import os
import psycopg2
import bcrypt
import json
import random
import shutil # NEW: For file copying
import numpy as np # NEW: For image array handling
import nibabel as nib # NEW: For reading .nii files
from PIL import Image # NEW: For saving thumbnails
from fastapi import FastAPI, HTTPException, Request, File, UploadFile, Form # NEW: Added File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, validator
from typing import Optional, List, Dict
from uuid import UUID
from dotenv import load_dotenv
from datetime import datetime, timezone, timedelta
from email_utils import send_email 
import subprocess
import zipfile
import uuid

def convert_dicom_to_nii(dicom_dir: str, output_dir: str):
    """
    Converts a DICOM series folder into NIfTI using dcm2niix
    """
    os.makedirs(output_dir, exist_ok=True)

    cmd = [
        "dcm2niix",
        "-z", "y",        # create .nii.gz
        "-o", output_dir,
        dicom_dir
    ]

    try:
        subprocess.run(cmd, check=True)
    except subprocess.CalledProcessError as e:
        raise RuntimeError("DICOM to NIfTI conversion failed") from e


import psycopg2

DB_HOST = "localhost"
DB_NAME = "Radiology_kbs"
DB_USER = "postgres"
DB_PASSWD = "123456"
DB_PORT = 5433   

# 1. Load Environment Variables
load_dotenv()

# 2. Configuration
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_NAME = os.getenv("DB_NAME", "your_db_name")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWD = os.getenv("DB_PASSWORD", "password")

# PATH CONFIGURATION
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Define the exact paths to your folders
NII_DIR = os.path.join(BASE_DIR, "nii")
THUMB_DIR = os.path.join(BASE_DIR, "nii_thumbnails")
print("========== STATIC FILE DEBUG ==========")
print("BASE_DIR:", BASE_DIR)
print("NII_DIR:", NII_DIR)
print("NII EXISTS:", os.path.exists(NII_DIR))
if os.path.exists(NII_DIR):
    print("FILES:", os.listdir(NII_DIR))
print("======================================")


# Ensure directories exist
os.makedirs(NII_DIR, exist_ok=True)
os.makedirs(THUMB_DIR, exist_ok=True)

app = FastAPI()

# 1. SETUP CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. VERIFY AND MOUNT
# Mount NIfTI Files
if os.path.exists(NII_DIR):
    app.mount("/nii", StaticFiles(directory=NII_DIR), name="nii")
    print(f"✅ Mounted '/nii' to: {NII_DIR}")
else:
    print(f"❌ ERROR: Could not find folder: {NII_DIR}")

# Mount Thumbnails
if os.path.exists(THUMB_DIR):
    app.mount("/nii_thumbnails", StaticFiles(directory=THUMB_DIR), name="thumbnails")
    print(f"✅ Mounted '/nii_thumbnails' to: {THUMB_DIR}")
else:
    print(f"❌ ERROR: Could not find folder: {THUMB_DIR}")

# DB CONNECTION
# ================================
def get_db():
    return psycopg2.connect(
        host="localhost",
        port=5433,
        dbname="Radiology_kbs",
        user="postgres",
        password="123456"
    )




# ================================
# Pydantic Models
# ================================
class LoginModel(BaseModel):
    email: str
    password: str
    

class EmailInput(BaseModel):
    email: str

class OtpVerifyInput(BaseModel):
    email: str
    otp: str

class PasswordInput(BaseModel):
    email: str
    password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: str
    organization_name: Optional[str] = None
    license_no: Optional[str] = None

class AnnotationCreate(BaseModel):
    scan_id: int
    tool_type: str  
    label: Optional[str] = None
    color: Optional[str] = "#FF0000"
    data: Dict 

class CommentCreate(BaseModel):
    text: str
    user_id: int
    annotation_id: Optional[str] = None
    
    @validator('annotation_id', pre=True)
    def validate_annotation_id(cls, v):
        if v is None or v == '' or v == 'null':
            return None
        return str(v)

# ================================
# AUTH & USER ROUTES (Standard)
# ================================
@app.post("/auth/send-otp")
def send_otp(data: EmailInput):
    conn = get_db()
    cursor = conn.cursor()

    email = data.email.lower()

    # Check if user already exists
    cursor.execute(
        "SELECT user_id, email_verified FROM users_ip WHERE email=%s",
        (email,)
    )
    user = cursor.fetchone()

    if user and user[1]:
        cursor.close()
        conn.close()
        raise HTTPException(400, "User already exists")

    # Create user if not exists
    if not user:
        cursor.execute(
            """
            INSERT INTO users_ip (email, email_verified)
            VALUES (%s, %s)
            RETURNING user_id
            """,
            (email, False)
        )
        user_id = cursor.fetchone()[0]
    else:
        user_id = user[0]

    # 🔥 Delete old OTPs (important)
    cursor.execute(
        "DELETE FROM email_otps WHERE user_id=%s",
        (user_id,)
    )

    # Generate OTP
    otp = str(random.randint(100000, 999999))
    expiry = datetime.now(timezone.utc) + timedelta(minutes=10)

    # Insert OTP
    cursor.execute(
        """
        INSERT INTO email_otps (user_id, otp_code, expires_at)
        VALUES (%s, %s, %s)
        """,
        (user_id, otp, expiry)
    )

    conn.commit()
    cursor.close()
    conn.close()

    # ✅ CORRECT email call (3 arguments)
    send_email(
        email,
        "Your OTP Verification Code",
        f"Your OTP is: {otp}\n\nThis OTP is valid for 10 minutes."
    )

    return {"message": "OTP sent successfully"}


@app.post("/auth/verify-otp")
def verify_otp(data: OtpVerifyInput):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT o.id, o.expires_at, u.user_id 
        FROM email_otps o 
        JOIN users_ip u ON u.user_id = o.user_id 
        WHERE u.email=%s AND o.otp_code=%s
        ORDER BY o.created_at DESC
        LIMIT 1
    """, (data.email.lower(), data.otp))

    record = cursor.fetchone()

    if not record:
        cursor.close()
        conn.close()
        raise HTTPException(400, "Invalid OTP")

    expires_at = record[1]

    # 🔥 FIX: make timezone-aware
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at < datetime.now(timezone.utc):
        cursor.close()
        conn.close()
        raise HTTPException(400, "OTP expired")

    cursor.execute(
        "UPDATE users_ip SET email_verified=TRUE WHERE user_id=%s",
        (record[2],)
    )

    conn.commit()
    cursor.close()
    conn.close()

    return {"message": "OTP verified successfully"}


# ================================
# REQUEST MODELS
# ================================
class ChatCreate(BaseModel):
    annotation_id: str 
    user_id: int
    message: str

class UserOut(BaseModel):
    user_id: int
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    email: str
    role: str
    registered_on: str

class UserUpdate(BaseModel):
    first_name: str
    last_name: str


@app.get("/")
def home():
    return {"message": "Backend running!", "url_configured": BACKEND_URL}


# ================================
# AUTH
# ================================
@app.post("/auth/set-password")
def set_password(data: PasswordInput):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT email_verified FROM users_ip WHERE email=%s",
        (data.email.lower(),)
    )
    user = cursor.fetchone()

    if not user or not user[0]:
        raise HTTPException(400, "Email not verified")

    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()

    cursor.execute(
        """
        UPDATE users_ip
        SET
            password_hash = %s,
            first_name = %s,
            last_name = %s,
            role = %s,
            organization_name = %s,
            license_no = %s
        WHERE email = %s
        """,
        (
            hashed,
            data.first_name,
            data.last_name,
            data.role,
            data.organization_name,
            data.license_no,
            data.email.lower()
        )
    )

    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "User registered successfully"}



@app.post("/login")
def login(data: LoginModel):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT user_id, first_name, last_name, email, role, password_hash
        FROM users_ip
        WHERE email = %s
    """, (data.email.lower(),))

    row = cursor.fetchone()
    cursor.close()
    conn.close()

    if not row:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_id, first_name, last_name, email, role, password_hash = row

    if not bcrypt.checkpw(data.password.encode(), password_hash.encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
        "success": True,
        "message": "Login successful",
        "user": {
            "user_id": user_id,
            "first_name": first_name,
            "last_name": last_name,
            "email": email,
            "role": role
        }
    }

# ================================
# NEW: THUMBNAIL GENERATOR
# ================================
def generate_thumbnail(nii_path, thumb_path):
    """
    Reads .nii, normalizes data, and saves middle slice as PNG.
    """
    try:
        # 1. Load NIfTI
        img = nib.load(nii_path)
        data = img.get_fdata()

        # 2. Handle 4D data (Time series)
        if len(data.shape) == 4:
            data = data[:, :, :, 0]

        # 3. Get Middle Slice (Axial) & Rotate
        # We rotate 90 degrees because NIfTI data is often "sideways" in array form
        z_center = data.shape[2] // 2
        slice_data = np.rot90(data[:, :, z_center])

        # 4. CRITICAL: Normalize to 0-255 range
        # MRI raw values can be 0-4000. PNG needs 0-255.
        data_min = np.min(slice_data)
        data_max = np.max(slice_data)

        if data_max - data_min == 0:
            normalized_data = slice_data # Handle empty/black images
        else:
            normalized_data = ((slice_data - data_min) / (data_max - data_min)) * 255

        # 5. Save Image
        image = Image.fromarray(normalized_data.astype('uint8')).convert('L')
        image.save(thumb_path)
        return True
        
    except Exception as e:
        print(f"⚠️ Thumbnail generation failed: {e}")
        return False

# ================================
# NEW: UPLOAD ENDPOINT
# ================================
@app.post("/upload")
async def upload_scan(
    file: UploadFile = File(...),
    case_id: str = Form(...),
    scan_type: str = Form(...),
    user_id: int = Form(...)  # <--- Received from Frontend FormData
):
    try:
        # 1. Prepare Filenames
        # Clean the filename to remove spaces
        safe_filename = f"{case_id}_{file.filename.replace(' ', '_')}"
        thumb_filename = f"{safe_filename}.png"

        # Define full system paths (Where to save on disk)
        nii_path_local = os.path.join(NII_DIR, safe_filename)
        thumb_path_local = os.path.join(THUMB_DIR, thumb_filename)

        # 2. Save the NIfTI File to Disk
        with open(nii_path_local, "wb+") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 3. Generate the Thumbnail
        has_thumb = generate_thumbnail(nii_path_local, thumb_path_local)

        # 4. Prepare Data for DB
        # This is what goes into the DB column 'thumbnail_path'
        db_thumb_val = thumb_filename if has_thumb else None 

        # 5. Insert into Database
        conn = get_db()
        cursor = conn.cursor()
        
        insert_query = """
            INSERT INTO rad_scans 
            (case_id, file_path, user_id, scan_type, scan_date, thumbnail_path)
            VALUES (%s, %s, %s, %s, NOW(), %s)
            RETURNING scan_id
        """
        
        # Now using the dynamic user_id passed from the form
        cursor.execute(insert_query, (case_id, safe_filename, user_id, scan_type, db_thumb_val))
        
        scan_id = cursor.fetchone()[0]
        conn.commit()
        
        cursor.close()
        conn.close()

        return {"status": "success", "scan_id": scan_id}

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
# ================================
# RADIOLOGY SCANS
# ================================
@app.get("/scans")
def get_scans():
    conn = get_db()
    cursor = conn.cursor()

    # Query the NEW rad_scans table
    cursor.execute("""
        SELECT scan_id, case_id, file_path, scan_date, scan_type, thumbnail_path 
        FROM rad_scans
        ORDER BY scan_date DESC
    """)
    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    # FIX: Initialize the list before using it!
    result = [] 

    for r in rows:
        scan_id, case_id, file_path, scan_date, scan_type, thumb_path = r
        
        filename = os.path.basename(file_path) # e.g., "CT_Abdo.nii"
        
        # Construct the URL that Papaya will load
        file_url = f"{BACKEND_URL}/nii/{filename}"
        
        thumb_url = None
        if thumb_path:
            thumb_url = f"{BACKEND_URL}/nii_thumbnails/{os.path.basename(thumb_path)}"

        result.append({
            "scan_id": scan_id,
            "case_id": case_id,
            "scan_type": scan_type, 
            "scan_date": scan_date.strftime("%Y-%m-%d"),
            "file_url": file_url,   
            "filename": filename,
            "thumbnail": thumb_url
        })
        
    return {"success": True, "data": result}

# ================================
# ANNOTATIONS (Adapted for 3D)
# ================================
@app.post("/annotations")
def create_annotation(data: AnnotationCreate):
    conn = get_db()
    cursor = conn.cursor()
    
    # Save 3D coordinates (x,y,z) in the 'data' JSON column
    cursor.execute("""
        INSERT INTO annotations (scan_id, tool_type, label, color, data)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id
    """, (data.scan_id, data.tool_type, data.label, data.color, json.dumps(data.data)))
    
    ann_id = cursor.fetchone()[0]
    conn.commit()
    cursor.close()
    conn.close()
    return {"success": True, "id": ann_id}

@app.get("/annotations/scan/{scan_id}")
def get_scan_annotations(scan_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, tool_type, label, color, data, created_at 
        FROM annotations WHERE scan_id=%s
    """, (scan_id,))
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    
    anns = []
    for r in rows:
        anns.append({
            "id": r[0],
            "tool_type": r[1],
            "label": r[2],
            "color": r[3],
            "data": r[4], # Contains x,y,z
            "created_at": r[5].isoformat()
        })
    return {"success": True, "annotations": anns}

# ================================
# COMMENTS (Unchanged logic)
# ================================
@app.get("/scans/{scan_id}/comments")
def get_comments(scan_id: int):
    conn = get_db()
    cursor = conn.cursor()
    # Join on rad_scans via annotations is tricky if comment is general
    # Simplified query for comments linked to annotations on this scan
    cursor.execute("""
        SELECT c.id, c.message, u.first_name, c.created_at, c.annotation_id
        FROM annotation_chats c
        JOIN users_ip u ON c.user_id = u.user_id
        JOIN annotations a ON c.annotation_id = a.id
        WHERE a.scan_id = %s
        ORDER BY c.created_at ASC
    """, (scan_id,))
    
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return [{
        "id": r[0],
        "text": r[1],
        "user": r[2],
        "created_at": r[3].isoformat(),
        "annotation_id": str(r[4])
    } for r in rows]

@app.post("/scans/{scan_id}/comments")
async def post_comment(scan_id: int, request: Request):
    try:
        body = await request.json()
        data = CommentCreate(**body)
    except:
        raise HTTPException(400, "Invalid JSON")
        
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("INSERT INTO annotation_chats (annotation_id, user_id, message) VALUES (%s, %s, %s) RETURNING id",
                   (data.annotation_id, data.user_id, data.text))
    
    cid = cursor.fetchone()[0]
    conn.commit()
    cursor.close()
    conn.close()
    return {"success": True, "id": cid}

@app.get("/users/{user_id}", response_model=UserOut)
def get_user_profile(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    # Query the database for the specific user
    cursor.execute("""
        SELECT user_id, first_name, last_name, email, role, created_at 
        FROM users_ip 
        WHERE user_id = %s
    """, (user_id,))
    
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Map the database result to the Pydantic model
    return {
        "user_id": user[0],
        "first_name": user[1] or "",
        "last_name": user[2] or "",
        "email": user[3],
        "role": user[4] or "user",
        "registered_on": str(user[5]) if user[5] else ""
    }
@app.post("/upload-dicom")
async def upload_dicom(
    file: UploadFile = File(...),
    case_id: str = Form(...),
    scan_type: str = Form("CT"),
    user_id: int = Form(...)
):
    try:
        uid = str(uuid.uuid4())

        # ---------- temp dirs ----------
        temp_root = os.path.join(BASE_DIR, "tmp_dicom", uid)
        dicom_dir = os.path.join(temp_root, "dicom")
        out_dir = os.path.join(temp_root, "out")

        os.makedirs(dicom_dir, exist_ok=True)
        os.makedirs(out_dir, exist_ok=True)

        # ---------- save zip ----------
        zip_path = os.path.join(temp_root, file.filename)
        with open(zip_path, "wb") as f:
            shutil.copyfileobj(file.file, f)

        # ---------- unzip ----------
        with zipfile.ZipFile(zip_path, "r") as zip_ref:
            zip_ref.extractall(dicom_dir)

        # ---------- convert ----------
        subprocess.run(
            ["dcm2niix", "-z", "y", "-o", out_dir, dicom_dir],
            check=True
        )

        # ---------- find nii ----------
        nii_files = [f for f in os.listdir(out_dir) if f.endswith(".nii.gz")]
        if not nii_files:
            raise HTTPException(500, "No NIfTI generated")

        nii_src = os.path.join(out_dir, nii_files[0])
        final_name = f"{case_id}_{nii_files[0]}"
        nii_dst = os.path.join(NII_DIR, final_name)

        shutil.move(nii_src, nii_dst)

        # ---------- thumbnail ----------
        thumb_name = f"{final_name}.png"
        thumb_path = os.path.join(THUMB_DIR, thumb_name)
        generate_thumbnail(nii_dst, thumb_path)

        # ---------- DB ----------
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO rad_scans
            (case_id, file_path, user_id, scan_type, scan_date, thumbnail_path)
            VALUES (%s, %s, %s, %s, NOW(), %s)
            RETURNING scan_id
        """, (case_id, final_name, user_id, scan_type, thumb_name))

        scan_id = cursor.fetchone()[0]
        conn.commit()
        cursor.close()
        conn.close()

        # ---------- cleanup ----------
        shutil.rmtree(temp_root, ignore_errors=True)

        return {
            "success": True,
            "scan_id": scan_id,
            "filename": final_name
        }

    except subprocess.CalledProcessError:
        raise HTTPException(500, "dcm2niix failed – invalid DICOM series")

    except Exception as e:
        raise HTTPException(500, str(e))


