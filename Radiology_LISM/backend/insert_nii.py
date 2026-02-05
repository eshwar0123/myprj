import psycopg2
import os

def insert_nii_to_db(case_id, file_path, thumb_path, user_id):
    """
    Inserts a NIfTI scan record into the PostgreSQL database.
    Assumes the NIfTI file ALREADY exists inside backend/nii/
    """

    # =========================
    # DATABASE CONFIG
    # =========================
    DB_HOST = "localhost"
    DB_NAME = "Radiology_kbs"
    DB_USER = "postgres"
    DB_PASS = "123456"   # ✅ correct password
    DB_PORT = 5433                 # ✅ correct port (INT)

    conn = None
    cursor = None

    try:
        # =========================
        # CONNECT TO DATABASE
        # =========================
        conn = psycopg2.connect(
            host=DB_HOST,
            dbname=DB_NAME,
            user=DB_USER,
            password=DB_PASS,
            port=DB_PORT
        )

        cursor = conn.cursor()

        # =========================
        # PREPARE DATA
        # =========================
        # 🔥 CRITICAL FIX:
        # Store ONLY the filename, not full path
        file_name = os.path.basename(file_path)
        thumb_name = os.path.basename(thumb_path) if thumb_path else None

        scan_type = "CT"  # or MRI, XRAY, etc.

        # =========================
        # SQL QUERY
        # =========================
        insert_query = """
            INSERT INTO rad_scans
            (case_id, file_path, scan_type, user_id, thumbnail_path)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING scan_id;
        """

        # =========================
        # EXECUTE QUERY
        # =========================
        cursor.execute(
            insert_query,
            (case_id, file_name, scan_type, user_id, thumb_name)
        )

        scan_id = cursor.fetchone()[0]
        conn.commit()

        print(f"✅ Successfully inserted NII scan")
        print(f"   Scan ID   : {scan_id}")
        print(f"   File Name : {file_name}")
        print(f"   Thumbnail : {thumb_name}")

        return scan_id

    except Exception as error:
        print("❌ Error inserting NII scan")
        print(error)

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# =========================
# USAGE EXAMPLE
# =========================
if __name__ == "__main__":
    """
    BEFORE running this:
    Make sure these files EXIST in backend/nii/ and backend/nii_thumbnails/
    """

    insert_nii_to_db(
        case_id="9",
        file_path="1_Shull_MRI_MR_Gd.nii",     # ✅ must exist in backend/nii/
        thumb_path="1_Shull_MRI_MR_Gd.nii.png",# ✅ must exist in backend/nii_thumbnails/
        user_id=4
    )
