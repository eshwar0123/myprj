You need **two terminals**: one for the backend and one for the frontend.

---

## Backend Setup & Run

Open **Terminal 1** and run the following commands:

```bash
cd backend

# Create virtual environment
python -m venv venvname

# Activate virtual environment
source venvname/Scripts/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend server
uvicorn main:app --reload
```

Once started, the backend will be available at:

```
http://127.0.0.1:8000
```

---

## Frontend Setup & Run

Open **Terminal 2** and run:

```bash
cd imaging-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at:

```
http://localhost:5173
```

---

## Environment Variables (.env)

The backend uses environment variables for sensitive configuration such as database credentials.

### Step 1: Create `.env` file

Inside the `backend/` directory, create a file named `.env`:

```env
DB_PASSWORD=""
DB_NAME=""
EMAIL_USER=""
EMAIL_PASS=""
# FOR LOCAL DEVELOPMENT
BACKEND_URL="http://localhost:8000"
# FOR NGROK (Public Access)
#BACKEND_URL="https://untaintable-semisocialistic-jadwiga.ngrok-free.dev(NGROK URL)"
```

Fill in the actual values locally. **Do not commit this file to GitHub.**

---

## 🗄️ Database Setup

## Refer queries below to create tables in DB using python script

## scans table
```
CREATE TABLE IF NOT EXISTS scans (
scan_id SERIAL PRIMARY KEY,
case_id VARCHAR(50) NOT NULL,
file_path TEXT NOT NULL,
user_id INTEGER,
scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
thumbnail_path TEXT,
CONSTRAINT fk_scans_user
FOREIGN KEY (user_id)
REFERENCES users_ip(user_id)
ON DELETE NO ACTION
);

```
## users_ip table
```
CREATE TABLE IF NOT EXISTS users_ip (
    user_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    email_verified BOOLEAN DEFAULT FALSE
);

```
## annotations table

```
CREATE TABLE IF NOT EXISTS annotations (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
scan_id INTEGER,
tool_type TEXT NOT NULL,
color TEXT NOT NULL,
label TEXT,
data JSONB NOT NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT fk_annotations_scan
FOREIGN KEY (scan_id)
REFERENCES scans(scan_id)
ON DELETE CASCADE
);
```

## email OTPs table
```
CREATE TABLE IF NOT EXISTS email_otps (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users_ip(user_id) ON DELETE CASCADE,
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## annotation chats table
```
CREATE TABLE IF NOT EXISTS annotation_chats (
    id SERIAL PRIMARY KEY,
    annotation_id UUID NOT NULL,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_chats_annotation
        FOREIGN KEY (annotation_id)
        REFERENCES annotations(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_chats_user
        FOREIGN KEY (user_id)
        REFERENCES users_ip(user_id)
        ON DELETE CASCADE
);
```
## Important Notes

* `venv/`, `.env`, `node_modules/`, generated image tiles (DZI `_files/`) are **intentionally ignored** via `.gitignore`.
* Large imaging data and generated tiles should be stored outside Git or in object storage.
* Always activate the virtual environment before running backend commands.
* Rename the paths according to your folders
---

## Tech Stack

**Backend**

* Python
* FastAPI
* Uvicorn
* OpenSlide

**Frontend**

* React
* Vite
* OpenSeadragon (for image viewing)

---

