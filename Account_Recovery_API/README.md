# Educational Portal — Account Registration, Verification & Recovery API

A Node.js and Express.js REST API built with an MVC architecture that supports user registration with profile picture uploads via Cloudinary, email verification using SHA-256 hashed tokens and Nodemailer, JWT-based login, and secure password recovery.

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB Atlas, Mongoose
- **File Uploads & Cloud Storage:** Multer (memory storage), Cloudinary
- **Email Service:** Nodemailer (SMTP sandbox / test email service)
- **Security & Hashing:** `bcryptjs` (password hashing), Node.js `crypto` (SHA-256 token hashing), `jsonwebtoken`
- **Environment Management:** `dotenv`

---

## Project Structure

```text
account-recovery-api/
├── config/
│   ├── cloudinary.js         # Cloudinary SDK configuration
│   ├── db.js                 # MongoDB Atlas connection logic
│   └── mailer.js             # Nodemailer SMTP transporter setup
├── controllers/
│   └── authController.js     # Registration, verification, login, and password reset logic
├── middleware/
│   └── uploadMiddleware.js   # Multer memory storage, file type & 2 MB size validation
├── models/
│   └── User.js               # Mongoose schema for user records and token hashes
├── routes/
│   └── authRoutes.js         # Authentication and account recovery endpoints
├── .env.example              # Environment variable placeholders
├── .gitignore                # Ignores node_modules and .env
├── package.json              # Project metadata, dependencies, and scripts
├── README.md                 # Setup and Postman testing documentation
└── server.js                 # Express app initialization and error-handling middleware
```

---

## Setup & Installation

### 1. Clone or Extract the Project
```bash
cd account-recovery-api
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory by copying `.env.example`:
```bash
cp .env.example .env
```

Fill in your credentials inside `.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
BASE_URL=http://localhost:5000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_test_email_user
EMAIL_PASS=your_test_email_password
EMAIL_FROM="Educational Portal <noreply@eduportal.test>"
```

### 4. Start the Local Server
- **Development mode (with Nodemon):**
  ```bash
  npm run dev
  ```
- **Standard mode:**
  ```bash
  npm start
  ```

The server will start on `http://localhost:5000`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user with a profile image (`multipart/form-data`) |
| `GET` | `/api/auth/verify/:token` | Verify user email address using the emailed verification token |
| `POST` | `/api/auth/login` | Authenticate a verified user and receive a JWT |
| `POST` | `/api/auth/forgot-password` | Generate a password reset token and email it to the user |
| `POST` | `/api/auth/reset-password/:token` | Reset password using the valid reset token |

---

## Postman Testing Guide

### 1. Register User (`POST /api/auth/register`)
- **Body Type:** `form-data`
- **Fields:**
  - `name` (Text): `Ali Khan`
  - `email` (Text): `ali.test@example.com`
  - `password` (Text): `Password123` (minimum 8 characters)
  - `profileImage` (File): Select a `.jpg`, `.jpeg`, or `.png` file under **2 MB**
- **Expected Response (`201 Created`):** User created with `isVerified: false`, Cloudinary `secure_url` saved, and verification email sent.
- **Negative Tests:**
  - Re-submit the same email → **`409 Conflict`** (`Email already registered`)
  - Upload a `.pdf` or `.txt` file → **`400 Bad Request`** (`Only JPG, JPEG, and PNG images are allowed`)
  - Upload an image larger than 2 MB → **`413 Payload Too Large`** (`Image size exceeds the 2 MB limit`)

### 2. Login Before Verification (`POST /api/auth/login`)
- **Body Type:** `raw` (`JSON`)
  ```json
  {
    "email": "ali.test@example.com",
    "password": "Password123"
  }
  ```
- **Expected Response (`403 Forbidden`):** `Email not verified. Please verify your email first.`

### 3. Verify Email (`GET /api/auth/verify/:token`)
- Open your test inbox (e.g., Mailtrap) and copy the verification link or token from the email.
- Send a `GET` request to `http://localhost:5000/api/auth/verify/<raw_token>`.
- **Expected Response (`200 OK`):** `Email verified successfully. You can now log in.`
- **Negative Test (Token Reuse / Expiry):**
  - Send the same `GET` request again → **`400 Bad Request`** (`Invalid or expired verification token`)

### 4. Login After Verification (`POST /api/auth/login`)
- Send the same JSON credentials from Step 2.
- **Expected Response (`200 OK`):** Returns `Login successful` along with a JWT `token`.

### 5. Forgot Password (`POST /api/auth/forgot-password`)
- **Body Type:** `raw` (`JSON`)
  ```json
  {
    "email": "ali.test@example.com"
  }
  ```
- **Expected Response (`200 OK`):** Generic confirmation message (returns the exact same `200` message even if an unregistered email is submitted).

### 6. Reset Password (`POST /api/auth/reset-password/:token`)
- Copy the reset token from the password reset email in your test inbox.
- **Body Type:** `raw` (`JSON`)
  ```json
  {
    "newPassword": "NewPassword456"
  }
  ```
- **Expected Response (`200 OK`):** `Password reset successfully. You can now log in.`
- **Negative Tests:**
  - Submit a `newPassword` shorter than 8 characters or an invalid token → **`400 Bad Request`**
  - Submit the same reset token a second time → **`400 Bad Request`** (`Invalid or expired reset token`)

### 7. Verify Password Update (`POST /api/auth/login`)
- Attempt login with old password (`Password123`) → **`401 Unauthorized`**
- Attempt login with new password (`NewPassword456`) → **`200 OK`**
