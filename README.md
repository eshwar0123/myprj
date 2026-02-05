
## Two folders-1.Pathology viewer 2.Radiology viewer

Each contains 2 folders- for backend and frontend.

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

Inside the `backend/` directory in both viewer folders, create a file named `.env`:

```env
DB_PASSWORD=""
DB_NAME=""
DB_HOST=""
DB_PORT=""
EMAIL_USER=""
EMAIL_PASS=""
# FOR LOCAL DEVELOPMENT
BACKEND_URL="http://localhost:8000"
# FOR NGROK (Public Access)-ngrok link
#BACKEND_URL=""
```

Fill in the actual values locally. **Do not commit this file to GitHub.**

---

## 🗄️ Database Setup

## Refer queries below to create tables in DB using python script

## Pathology database


## users_ip table
```
CREATE TABLE users_ip (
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

## email OTPs table
```
CREATE TABLE email_otps (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users_ip(user_id) ON DELETE CASCADE
);

```
## scans table
```
CREATE TABLE scans (
    scan_id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL,
    file_path TEXT NOT NULL,
    user_id INTEGER,
    scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    thumbnail_path TEXT,
    scan_type VARCHAR(10),
    FOREIGN KEY (user_id) REFERENCES users_ip(user_id)
);


```
## annotations table

```
CREATE TABLE annotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_id INTEGER,
    tool_type TEXT NOT NULL,
    color TEXT NOT NULL,
    label TEXT,
    data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scan_id) REFERENCES scans(scan_id) ON DELETE CASCADE
);

```


## annotation chats table
```
CREATE TABLE annotation_chats (
    id SERIAL PRIMARY KEY,
    annotation_id UUID,
    scan_id INTEGER,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (annotation_id) REFERENCES annotations(id) ON DELETE CASCADE,
    FOREIGN KEY (scan_id) REFERENCES scans(scan_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users_ip(user_id) ON DELETE CASCADE,
    CHECK (
        (annotation_id IS NOT NULL AND scan_id IS NOT NULL)
        OR
        (annotation_id IS NULL AND scan_id IS NOT NULL)
    )
);

```
## Radiology database

Same queries as pathology db to create users_ip, email_otps table.

## rad_scans table
```
CREATE TABLE rad_scans (
    scan_id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL,
    file_path TEXT NOT NULL,
    user_id INTEGER,
    scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    scan_type VARCHAR(20) NOT NULL,
    thumbnail_path TEXT,
    FOREIGN KEY (user_id) REFERENCES users_ip(user_id),
    CHECK (scan_type IN ('MRI', 'CT', 'XRAY', 'PET', 'ULTRASOUND'))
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
* Papaya viewer

---
