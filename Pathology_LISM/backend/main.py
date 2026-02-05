import os
import psycopg2
import bcrypt
import openslide
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel,validator
from typing import Optional, List, Dict
from uuid import UUID
import json
from dotenv import load_dotenv
import random
import datetime
from datetime import datetime, timezone
from datetime import timedelta
from email_utils import send_email
from pathlib import Path
import shutil 
from fastapi import File, UploadFile, Form
from openslide.deepzoom import DeepZoomGenerator
# 1. Load Environment Variables
load_dotenv()

# 2. Get Backend URL from .env (Fallback to localhost if not set)
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")
DB_PASSWD = os.getenv("DB_PASSWORD")
DB_NM = os.getenv("DB_NAME")

# ================================
# CONFIG
# ================================
SCAN_DIR = "./TCGA"
THUMBNAIL_DIR = r"D:\image_viewer\LISM\backend\thumbnails"
DZI_DIR_PATH = Path("./dzi_files")  # Renamed variable to avoid conflict
DB_NAME = DB_NM
DB_USER = "postgres"
DB_PASSWORD = DB_PASSWD
DB_HOST = "localhost"
DB_PORT = "5432"

os.makedirs(THUMBNAIL_DIR, exist_ok=True)
DZI_DIR_PATH.mkdir(parents=True, exist_ok=True)

app = FastAPI()

origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files
app.mount("/thumbnails", StaticFiles(directory=THUMBNAIL_DIR), name="thumbnails")
app.mount("/dzi", StaticFiles(directory=DZI_DIR_PATH), name="dzi")

# ================================
# DB CONNECTION
# ================================
def get_db():
    return psycopg2.connect(
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        host=DB_HOST,
        port=DB_PORT,
    )


# ================================
# REQUEST MODELS
# ================================
class AnnotationCreate(BaseModel):
    scan_id: int
    tool_type: str  # rect | circle | freehand
    label: Optional[str] = None
    color: Optional[str] = "#ff0000"
    data: Dict  # geometry in IMAGE coords

class ChatCreate(BaseModel):
    annotation_id: str 
    user_id: int
    message: str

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

class LoginModel(BaseModel):
    email: str
    password: str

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


class CommentCreate(BaseModel):
    text: str
    user_id: int
    annotation_id: Optional[str] = None  # Accept string UUIDs or null
    
    @validator('annotation_id', pre=True)
    def validate_annotation_id(cls, v):
        # Allow None, empty string, or any string value
        if v is None or v == '' or v == 'null':
            return None
        return str(v)
    
class LabelUpdate(BaseModel):
    label: str
    color: Optional[str] = None
# ================================
# HELPER: DZI & THUMBNAIL GEN
# ================================

def generate_dzi_tiles(svs_path: str, dzi_base: str):
    """Generates .dzi file cxd d tiles directory."""
    try:
        print(f"Generating DZI for: {svs_path}")
        slide = openslide.OpenSlide(svs_path)
        
        # Configuration matches your snippet
        TILE_SIZE = 256
        OVERLAP = 0
        FORMAT = "jpeg"
        
        dz = DeepZoomGenerator(slide, tile_size=TILE_SIZE, overlap=OVERLAP)
        
        # Define output paths using the global DZI_DIR_PATH
        dzi_xml_path = DZI_DIR_PATH / f"{dzi_base}.dzi"
        tiles_root = DZI_DIR_PATH / f"{dzi_base}_files"
        
        # Create tiles directory
        os.makedirs(tiles_root, exist_ok=True)
        
        # Write .dzi XML
        dzi_xml = f'''<?xml version="1.0" encoding="utf-8"?>
<Image TileSize="{TILE_SIZE}" Overlap="{OVERLAP}" Format="{FORMAT}" xmlns="http://schemas.microsoft.com/deepzoom/2008">
  <Size Width="{slide.dimensions[0]}" Height="{slide.dimensions[1]}" />
</Image>'''
        
        with open(dzi_xml_path, "w", encoding="utf-8") as f:
            f.write(dzi_xml)
            
        # Generate tiles
        for level in range(dz.level_count):
            level_dir = os.path.join(tiles_root, str(level))
            os.makedirs(level_dir, exist_ok=True)
            
            cols, rows = dz.level_tiles[level]
            for col in range(cols):
                for row in range(rows):
                    tile = dz.get_tile(level, (col, row))
                    tile_path = os.path.join(level_dir, f"{col}_{row}.{FORMAT}")
                    tile.save(tile_path)
        
        slide.close()
        return True
    except Exception as e:
        print(f"Error generating DZI: {e}")
        return False

def generate_thumbnail_img(svs_path: str, filename: str):
    """Generates a thumbnail and returns the local path."""
    try:
        thumb_name = f"{filename}.jpg"
        thumb_path = os.path.join(THUMBNAIL_DIR, thumb_name)
        
        slide = openslide.OpenSlide(svs_path)
        # Create 300x300 thumbnail as per snippet
        thumbnail = slide.get_thumbnail((300, 300))
        thumbnail.save(thumb_path, "JPEG")
        slide.close()
        
        return thumb_path
    except Exception as e:
        print(f"Error generating thumbnail: {e}")
        return None
    
#health
@app.get("/")
def home():
    return {"message": "Backend running!", "url_configured": BACKEND_URL}

#auth
@app.post("/auth/send-otp")
def send_otp(data: EmailInput):
    conn = get_db()
    cursor = conn.cursor()

    email = data.email.lower()
    cursor.execute("SELECT user_id, email_verified FROM users_ip WHERE email=%s", (email,))
    user = cursor.fetchone()

    if user and user[1]:
        raise HTTPException(400, "User already exists")

    if not user:
        cursor.execute(
            "INSERT INTO users_ip (email, email_verified) VALUES (%s, %s) RETURNING user_id",
            (email, False)
        )
        user_id = cursor.fetchone()[0]
    else:
        user_id = user[0]

    otp = str(random.randint(100000, 999999))
    expiry = datetime.now(timezone.utc) + timedelta(minutes=10)

    cursor.execute(
        "INSERT INTO email_otps (user_id, otp_code, expires_at) VALUES (%s, %s, %s)",
        (user_id, otp, expiry)
    )

    conn.commit()
    cursor.close()
    conn.close()

    send_email(email, otp)
    return {"message": "OTP sent successfully"}


@app.post("/auth/verify-otp")
def verify_otp(data: OtpVerifyInput):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT o.id, o.expires_at, u.user_id
        FROM email_otps o
        JOIN users_ip u ON u.user_id = o.user_id
        WHERE u.email=%s AND o.otp_code=%s
        ORDER BY o.created_at DESC
        """,
        (data.email.lower(), data.otp)
    )

    record = cursor.fetchone()
    if not record or record[1] < datetime.now(timezone.utc):
        raise HTTPException(400, "Invalid or expired OTP")

    cursor.execute(
        "UPDATE users_ip SET email_verified=TRUE WHERE user_id=%s",
        (record[2],)
    )

    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "OTP verified"}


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
            last_name = %s
        WHERE email = %s
        """,
        (hashed, data.first_name, data.last_name, data.email.lower())
    )

    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Password and profile set successfully"}


@app.post("/login")
def login(data: LoginModel):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT user_id, first_name, last_name, email, role, password_hash
        FROM users_ip
        WHERE email = %s
    """, (data.email,))
    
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

#upload
@app.post("/upload")
async def upload_scan(
    file: UploadFile = File(...),
    case_id: str = Form(...),
    scan_type: str = Form(...),
    user_id: int = Form(...)
):
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # 1. Prepare Paths
        # Ensure SCAN_DIR exists
        os.makedirs(SCAN_DIR, exist_ok=True)
        
        # Clean filename (replace spaces with underscores)
        safe_filename = file.filename.replace(" ", "_")
        
        # Full path where the SVS will be saved
        file_location = os.path.join(SCAN_DIR, safe_filename)
        
        # 2. Save SVS File to Disk
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)
            
        print(f"File saved to {file_location}")

        # 3. Generate Artifacts (DZI & Thumbnail)
        # Base name for DZI (remove .svs extension)
        dzi_base_name = os.path.splitext(safe_filename)[0]
        
        # Generate DZI
        dzi_success = generate_dzi_tiles(file_location, dzi_base_name)
        if not dzi_success:
            raise HTTPException(500, "Failed to generate DZI tiles")

        # Generate Thumbnail
        thumb_path = generate_thumbnail_img(file_location, safe_filename)
        
        # 4. Insert into Database
        # Note: We store the local path or filename depending on how your frontend retrieves it.
        # Based on your existing code, get_scans uses os.path.basename, so we save the full path or relative.
        # The schema provided: (case_id, file_path, user_id, scan_date, thumbnail_path, scan_type)
        
        cursor.execute(
            """
            INSERT INTO scans 
            (case_id, file_path, user_id, scan_type, scan_date, thumbnail_path)
            VALUES (%s, %s, %s, %s, NOW(), %s)
            RETURNING scan_id
            """,
            (
                case_id, 
                file_location, # Storing full relative path ./TCGA/filename.svs
                user_id, 
                scan_type, 
                thumb_path # Storing full path to thumbnail
            )
        )
        
        new_scan_id = cursor.fetchone()[0]
        conn.commit()
        
        return {
            "success": True, 
            "message": "Scan uploaded and processed successfully", 
            "scan_id": new_scan_id
        }

    except Exception as e:
        conn.rollback()
        print(f"Upload failed: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        cursor.close()
        conn.close()
        
#scans

@app.get("/scans")
def get_scans():
    conn = get_db()
    cursor = conn.cursor()
    result = [] 
    try:
        # Add scan_type to the SELECT query
        cursor.execute("SELECT scan_id, case_id, file_path, scan_date, thumbnail_path, scan_type FROM scans")
        rows = cursor.fetchall()
    except Exception as e:
        print(f"Database error: {e}")
        rows = []
    finally:
        cursor.close()
        conn.close()

    # ---------------------------------

    for scan_id, case_id, file_path, scan_date, thumbnail_path, scan_type in rows:
        scan_filename = os.path.basename(file_path)
        thumb_filename = os.path.basename(thumbnail_path)
        
        dzi_filename = os.path.splitext(scan_filename)[0] + ".dzi"

        # USE DYNAMIC BACKEND_URL
        thumbnail_url = f"{BACKEND_URL}/thumbnails/{thumb_filename}"
        dzi_url = f"{BACKEND_URL}/dzi/{dzi_filename}"

        result.append({
            "scan_id": scan_id,
            "case_id": case_id,
            "thumbnail": thumbnail_url,
            "dzi": dzi_url,
            "scan_date": scan_date.strftime("%Y-%m-%d %H:%M:%S"),
            "scan_type": scan_type
        })
        
    return {"success": True, "data": result}

#scan-metadata for dzi

@app.get("/scan-metadata/{scan_id}")
def get_scan_metadata(scan_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT file_path FROM scans WHERE scan_id = %s", (scan_id,))
    row = cursor.fetchone()

    cursor.close()
    conn.close()

    if not row:
        raise HTTPException(404, "Scan not found")

    file_path = os.path.join(SCAN_DIR, row[0])
    
    try:
        slide = openslide.OpenSlide(file_path)
        width, height = slide.dimensions
        size_mb = round(os.path.getsize(file_path) / (1024 * 1024), 2)
        
        mag = (
            slide.properties.get("aperio.AppMag")
            or slide.properties.get("openslide.objective-power")
            or "Unknown"
        )
    except Exception as e:
        print(f"Error reading slide: {e}")
        width, height, size_mb, mag = 0, 0, 0, "Unknown"

    filename = os.path.basename(file_path)
    dzi_name = os.path.splitext(filename)[0] + ".dzi"
    
    # USE DYNAMIC BACKEND_URL
    full_dzi_url = f"{BACKEND_URL}/dzi/{dzi_name}"

    return {
        "filename": filename,
        "magnification": f"{mag}x",
        "dimensions": f"{width} x {height}",
        "size": f"{size_mb} MiB",
        "dziUrl": full_dzi_url,
    }

#annotations

#add annotation
@app.post("/annotations")
def create_annotation(data: AnnotationCreate):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO annotations (scan_id, tool_type, label, color, data)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id
        """,
        (
            data.scan_id,
            data.tool_type,
            data.label,
            data.color,
            json.dumps(data.data),
        )
    )

    ann_id = cursor.fetchone()[0]
    conn.commit()
    cursor.close()
    conn.close()

    return {"success": True, "annotation_id": ann_id}

#delete annotation
@app.delete("/annotations/{ann_id}")
def delete_annotation(ann_id: UUID):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM annotations WHERE id = %s", (str(ann_id),))
    conn.commit()

    cursor.close()
    conn.close()
    return {"success": True}

#get annotations
@app.get("/annotations/scan/{scan_id}")
def get_annotations_for_scan(scan_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, tool_type, label, color, data, created_at
        FROM annotations
        WHERE scan_id = %s
        ORDER BY created_at
        """,
        (scan_id,)
    )

    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    annotations = [
        {
            "id": r[0],
            "tool_type": r[1],
            "label": r[2],
            "color": r[3],
            "data": r[4],
            "created_at": r[5].strftime("%Y-%m-%d %H:%M:%S")
        }
        for r in rows
    ]

    return {"success": True, "annotations": annotations}

#update label
@app.put("/annotations/{ann_id}/label")
def update_annotation_label(ann_id: str, payload: LabelUpdate):
    conn = get_db()
    cursor = conn.cursor()

    try:
        # We use COALESCE(%s, color). 
        # Logic: "Update the label to the new value. Update the color to the new value 
        # IF it is provided; otherwise keep the existing color."
        cursor.execute(
            """
            UPDATE annotations
            SET label = %s, 
                color = COALESCE(%s, color)
            WHERE id = %s
            RETURNING id, label, color
            """,
            (
                payload.label, 
                payload.color, 
                ann_id,
            )
        )
        
        updated_row = cursor.fetchone()
        conn.commit()

        if not updated_row:
             raise HTTPException(status_code=404, detail="Annotation not found")

        return {"success": True, "data": {"id": updated_row[0], "label": updated_row[1], "color": updated_row[2]}}

    except Exception as e:
        conn.rollback()
        print(f"Error updating label: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
#user profile

#get users
@app.get("/users/{user_id}", response_model=UserOut)
def get_user(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT user_id, first_name, last_name, email, role, created_at
        FROM users_ip
        WHERE user_id = %s
    """, (user_id,))

    row = cursor.fetchone()
    cursor.close()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "user_id": row[0],
        "first_name": row[1],
        "last_name": row[2],
        "email": row[3],
        "role": row[4],
        "registered_on": row[5].strftime("%B %d, %Y"),
    }

#update profile
@app.post("/users/{user_id}", response_model=UserOut)
def update_user(user_id: int, data: UserUpdate):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE users_ip
        SET first_name = %s, last_name = %s
        WHERE user_id = %s
        RETURNING user_id, first_name, last_name, email, role, created_at
    """, (data.first_name, data.last_name, user_id))

    row = cursor.fetchone()
    conn.commit()
    cursor.close()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "user_id": row[0],
        "first_name": row[1],
        "last_name": row[2],
        "email": row[3],
        "role": row[4],
        "registered_on": row[5].strftime("%B %d, %Y"),
    }

#comments
# ================================
# COMMENTS (Fixed for General + Specific)
# ================================

@app.get("/scans/{scan_id}/comments")
def get_scan_comments(scan_id: int, annotation_id: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()

    try:
        # Base query: We now filter by c.scan_id directly (since it's in the table)
        sql = """
            SELECT 
                c.id, 
                c.message, 
                c.user_id, 
                u.first_name, 
                u.last_name, 
                u.email,
                c.created_at, 
                c.annotation_id
            FROM annotation_chats c
            JOIN users_ip u ON c.user_id = u.user_id
            WHERE c.scan_id = %s
        """
        
        params = [scan_id]

        # LOGIC:
        # If annotation_id is provided -> Fetch comments SPECIFIC to that annotation
        # If annotation_id is None     -> Fetch GENERAL comments (where annotation_id IS NULL)
        if annotation_id:
            sql += " AND c.annotation_id = %s"
            params.append(annotation_id)
        else:
            sql += " AND c.annotation_id IS NULL"

        sql += " ORDER BY c.created_at ASC"

        cursor.execute(sql, tuple(params))
        rows = cursor.fetchall()

        comments = [
            {
                "id": r[0],
                "text": r[1],
                "user_id": r[2],
                "user_name": f"{r[3]} {r[4]}".strip() if r[3] or r[4] else "Unknown",
                "user_email": r[5],
                "created_at": r[6].isoformat() if r[6] else None,
                "annotation_id": str(r[7]) if r[7] else None
            }
            for r in rows
        ]
        return {"success": True, "comments": comments}
    
    except Exception as e:
        print(f"Error fetching comments: {e}")
        raise HTTPException(500, str(e))
    finally:
        cursor.close()
        conn.close()


@app.post("/scans/{scan_id}/comments")
def create_scan_comment(scan_id: int, data: CommentCreate):
    conn = get_db()
    cursor = conn.cursor()

    try:
        # 1. Validation: If annotation_id is provided, ensure it belongs to this scan
        if data.annotation_id:
            cursor.execute("SELECT scan_id FROM annotations WHERE id = %s", (data.annotation_id,))
            result = cursor.fetchone()
            if not result:
                raise HTTPException(404, "Annotation not found")
            if result[0] != scan_id:
                raise HTTPException(400, "Annotation does not belong to this scan")

        # 2. Insert Comment (Include scan_id!)
        # We pass data.annotation_id (which might be None) and scan_id (always present)
        cursor.execute(
            """
            INSERT INTO annotation_chats (scan_id, annotation_id, user_id, message, created_at)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id, created_at
            """,
            (
                scan_id, 
                data.annotation_id,  # Can be None (NULL)
                data.user_id, 
                data.text, 
                datetime.now(timezone.utc)
            )
        )
        row = cursor.fetchone()
        comment_id, created_at = row

        # 3. Fetch user details for response
        cursor.execute(
            "SELECT first_name, last_name, email FROM users_ip WHERE user_id = %s",
            (data.user_id,)
        )
        user_row = cursor.fetchone()
        conn.commit()

        return {
            "success": True,
            "id": comment_id,
            "text": data.text,
            "user_id": data.user_id,
            "user_name": f"{user_row[0]} {user_row[1]}".strip() if user_row else "Unknown",
            "user_email": user_row[2] if user_row else None,
            "created_at": created_at.isoformat(),
            "annotation_id": data.annotation_id
        }

    except HTTPException as he:
        conn.rollback()
        raise he
    except Exception as e:
        conn.rollback()
        print(f"Error creating comment: {e}")
        raise HTTPException(500, "Failed to create comment")
    finally:
        cursor.close()
        conn.close()