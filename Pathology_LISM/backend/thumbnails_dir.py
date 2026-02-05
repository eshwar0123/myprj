import os
import psycopg2
import openslide
from dotenv import load_dotenv

load_dotenv()

DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME=os.getenv("DB_NAME")
# Database Connection

# Directories
SCAN_DIR = "./TCGA"  # Directory containing .svs files
THUMBNAIL_DIR = "./thumbnails"  # Directory for storing thumbnails
os.makedirs(THUMBNAIL_DIR, exist_ok=True)  # Ensure thumbnail directory exists

def get_db_connection():
    return psycopg2.connect(
        dbname=DB_NAME,
        user="postgres",
        password=DB_PASSWORD,
        host="localhost",
        port="5432"
    )

def generate_thumbnails():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Fetch all .svs file paths from the database
    cursor.execute("SELECT case_id, file_path FROM scans")
    scans = cursor.fetchall()

    for scan_id, file_path in scans:
        filename = os.path.basename(file_path)
        thumbnail_path = os.path.join(THUMBNAIL_DIR, f"{filename}.jpg")

        # Generate thumbnail if it doesn't already exist
        if not os.path.exists(thumbnail_path):
            try:
                svs_path = os.path.join(SCAN_DIR, filename)
                slide = openslide.OpenSlide(svs_path)
                thumbnail = slide.get_thumbnail((300, 300))  # Create 300x300 thumbnail
                thumbnail.save(thumbnail_path, "JPEG")
                print(f"Generated thumbnail for {filename}")
            except Exception as e:
                print(f"Error generating thumbnail for {filename}: {e}")
                continue

        # Update the database with the thumbnail path
        thumbnail_url = f"http://127.0.0.1:8000/thumbnails/{filename}.jpg"
        cursor.execute(
            "UPDATE scans SET thumbnail_path = %s WHERE case_id = %s",
            (thumbnail_url, scan_id),
        )

    conn.commit()
    cursor.close()
    conn.close()
    print("Thumbnails generated and database updated successfully.")

if __name__ == "__main__":
    generate_thumbnails()
