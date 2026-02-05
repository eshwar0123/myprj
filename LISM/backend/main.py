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


@app.get("/")
def home():
    return {"message": "Backend running!", "url_configured": BACKEND_URL}


# ================================
# AUTH
# ================================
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


# ================================
# LIST SCANS
# ================================
@app.get("/scans")
def get_scans():
    conn = get_db()
    cursor = conn.cursor()

    # Add scan_type to the SELECT query
    cursor.execute("SELECT scan_id, case_id, file_path, scan_date, thumbnail_path, scan_type FROM scans")
    rows = cursor.fetchall()

    cursor.close()
    conn.close()

    result = []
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
            "scan_type": scan_type  # Add scan_type to response
        })
        
    return {"success": True, "data": result}


# ================================
# SCAN METADATA
# ================================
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


# ================================
# SAVE ANNOTATION
# ================================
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


# ================================
# GET ANNOTATIONS
# ================================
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


@app.post("/annotations/chat")
def add_annotation_chat(data: ChatCreate):
    conn = get_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO annotation_chats (annotation_id, user_id, message)
            VALUES (%s, %s, %s)
            RETURNING id, created_at
            """,
            (data.annotation_id, data.user_id, data.message)
        )
        
        result = cursor.fetchone()
        chat_id = result[0]
        created_at = result[1]

        conn.commit()
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

    return {
        "success": True,
        "chat_id": chat_id,
        "created_at": created_at.strftime("%Y-%m-%d %H:%M:%S")
    }


# ================================
# GET ALL CHATS (FIXED QUERY)
# ================================
@app.get("/annotations/chats/all")
def get_all_annotation_chats():
    conn = get_db()
    cursor = conn.cursor()

    # Fixed SQL Query: Explicitly joins tables to get user names
    cursor.execute(
        """
        SELECT 
            c.id, 
            c.annotation_id, 
            c.message, 
            c.user_id, 
            u.first_name, 
            u.last_name, 
            c.created_at, 
            a.scan_id
        FROM annotation_chats c
        JOIN annotations a ON a.id = c.annotation_id
        JOIN users_ip u ON c.user_id = u.user_id
        ORDER BY c.created_at DESC
        """
    )

    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    chats = [
        {
            "id": r[0],
            "annotation_id": str(r[1]),
            "text": r[2],
            "user_id": r[3],
            "sender": f"{r[4]} {r[5]}", # Manually constructs full name
            "created_at": r[6].strftime("%Y-%m-%d %H:%M:%S"),
            "scan_id": r[7],
        }
        for r in rows
    ]

    return {"success": True, "chats": chats}


@app.get("/annotations/{annotation_id}/chats")
def get_chats_for_annotation(annotation_id: str):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT 
            c.id, 
            c.message, 
            c.user_id, 
            u.first_name, 
            u.last_name, 
            c.created_at
        FROM annotation_chats c
        JOIN users_ip u ON c.user_id = u.user_id
        WHERE c.annotation_id = %s
        ORDER BY c.created_at ASC
        """,
        (annotation_id,)
    )

    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    chats = [
        {
            "id": r[0],
            "text": r[1],
            "user_id": r[2],
            "sender": f"{r[3]} {r[4]}",
            "created_at": r[5].strftime("%H:%M")
        }
        for r in rows
    ]

    return {"success": True, "chats": chats}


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


@app.put("/annotations/{ann_id}/label")
def update_annotation_label(ann_id: UUID, label_data: Dict):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        """
        UPDATE annotations
        SET label = %s, color = %s
        WHERE id = %s
        """,
        (
            label_data.get("label"),
            label_data.get("color"),
            str(ann_id),
        )
    )

    conn.commit()
    cursor.close()
    conn.close()
    return {"success": True}


@app.delete("/annotations/{ann_id}")
def delete_annotation(ann_id: UUID):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM annotations WHERE id = %s", (str(ann_id),))
    conn.commit()

    cursor.close()
    conn.close()
    return {"success": True}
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
@app.get("/scans/{scan_id}/comments")
def get_scan_comments(scan_id: int, annotation_id: Optional[str] = None):
    """
    Get all comments for a scan, optionally filtered by annotation_id
    """
    conn = get_db()
    cursor = conn.cursor()

    if annotation_id:
        # When filtering by annotation_id, just query annotation_chats directly
        cursor.execute(
            """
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
            WHERE c.annotation_id = %s
            ORDER BY c.created_at ASC
            """,
            (annotation_id,)
        )
    else:
        # Get all comments for the scan - use LEFT JOIN to include orphaned comments
        cursor.execute(
            """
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
            LEFT JOIN annotations a ON a.id = c.annotation_id
            JOIN users_ip u ON c.user_id = u.user_id
            WHERE a.scan_id = %s OR (c.annotation_id IS NULL)
            ORDER BY c.created_at ASC
            """,
            (scan_id,)
        )

    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    comments = [
        {
            "id": r[0],
            "text": r[1],
            "user_id": r[2],
            "user_name": f"{r[3]} {r[4]}".strip() if r[3] or r[4] else None,
            "user_email": r[5],
            "created_at": r[6].isoformat(),
            "annotation_id": str(r[7]) if r[7] else None
        }
        for r in rows
    ]

    return comments

# ADD THIS ENDPOINT - Create a new comment
@app.post("/scans/{scan_id}/comments")
def create_scan_comment(scan_id: int, data: CommentCreate):
    """
    Create a new comment for a scan (optionally linked to an annotation)
    """
    conn = get_db()
    cursor = conn.cursor()

    # Add debug logging
    print(f"Creating comment - annotation_id: {data.annotation_id}, user_id: {data.user_id}")

    # If annotation_id provided, verify it belongs to this scan
    if data.annotation_id:
        try:
            cursor.execute(
                "SELECT scan_id FROM annotations WHERE id = %s",
                (data.annotation_id,)
            )
            result = cursor.fetchone()
            if not result or result[0] != scan_id:
                cursor.close()
                conn.close()
                raise HTTPException(400, "Invalid annotation_id for this scan")
        except Exception as e:
            cursor.close()
            conn.close()
            print(f"Error checking annotation: {e}")
            raise HTTPException(400, f"Invalid annotation_id: {str(e)}")

    try:
        # Insert into annotation_chats table
        cursor.execute(
            """
            INSERT INTO annotation_chats (annotation_id, user_id, message, created_at)
            VALUES (%s, %s, %s, %s)
            RETURNING id, created_at
            """,
            (
                data.annotation_id,  # Send as-is, let PostgreSQL handle it
                data.user_id,
                data.text,
                datetime.now(timezone.utc)
            )
        )

        row = cursor.fetchone()
        comment_id, created_at = row

        # Get user info for the response
        cursor.execute(
            """
            SELECT first_name, last_name, email
            FROM users_ip
            WHERE user_id = %s
            """,
            (data.user_id,)
        )
        user_row = cursor.fetchone()

        conn.commit()
        print(f"Comment created successfully - id: {comment_id}")
        
    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Database error: {str(e)}")
        raise HTTPException(500, f"Failed to create comment: {str(e)}")
    
    cursor.close()
    conn.close()

    return {
        "id": comment_id,
        "text": data.text,
        "user_id": data.user_id,
        "user_name": f"{user_row[0]} {user_row[1]}".strip() if user_row and (user_row[0] or user_row[1]) else None,
        "user_email": user_row[2] if user_row else None,
        "created_at": created_at.isoformat(),
        "annotation_id": data.annotation_id
    }
from fastapi import Request

@app.post("/scans/{scan_id}/comments")
async def create_comment_endpoint(scan_id: int, request: Request):
    # Log the raw body
    body = await request.body()
    print(f"Raw body received: {body.decode()}")
    
    # Try to parse it
    import json
    data = json.loads(body)
    print(f"Parsed data: {data}")
    print(f"annotation_id type: {type(data.get('annotation_id'))}")
    print(f"annotation_id value: {repr(data.get('annotation_id'))}")
    
    # Now try normal parsing
    comment_data = CommentCreate(**data)
    return create_scan_comment(scan_id, comment_data)