import os
import psycopg2
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME=os.getenv("DB_NAME")

# Directory containing the scans
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SCAN_DIR = os.path.join(BASE_DIR, "TCGA")

# Connect to the database
def get_db_connection():
    return psycopg2.connect(
        dbname=DB_NAME,
        user="postgres",
        password=DB_PASSWORD,
        host="localhost",
        port="5432"
    )

def populate_completed_scans():
    conn = get_db_connection()
    cursor = conn.cursor()

    for filename in os.listdir(SCAN_DIR):
        if filename.endswith(".svs"):
            case_id = filename.split(".")[0]  # Extract case_id from filename
            file_path = os.path.join(SCAN_DIR, filename)

            # Insert data into the database
            query = """
                INSERT INTO scans (case_id, file_path, scan_date)
                VALUES (%s, %s, %s)
            """
            cursor.execute(query, (case_id, filename, datetime.now()))

    conn.commit()
    cursor.close()
    conn.close()
    print("Database populated successfully.")

if __name__ == "__main__":
    populate_completed_scans()
