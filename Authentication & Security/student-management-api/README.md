# Student Management REST API

A secure Node.js, Express, and MongoDB Atlas REST API supporting student registration, JWT authentication, Cloudinary image uploads, Nodemailer welcome emails, and Role-Based Access Control (RBAC).

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI, JWT Secret, Cloudinary API keys, and Nodemailer SMTP credentials (e.g., Ethereal Email or Mailtrap).

3. **Seed the Admin Account**
   ```bash
   npm run seed:admin
   ```

4. **Start the Server**
   ```bash
   npm run dev
   ```

## Postman Testing Checklist

| Test Case | Method & Endpoint | Body / Headers | Expected Status |
| :--- | :--- | :--- | :---: |
| **Successful Registration** | `POST /api/auth/register` | `form-data`: `name`, `email`, `password` (8+ chars), `course`, `profileImage` (JPG/PNG < 2MB) | **201** |
| **Invalid Email Format** | `POST /api/auth/register` | `form-data` with malformed `email` (e.g., `user@invalid`) | **400** |
| **Unsupported File Type** | `POST /api/auth/register` | `form-data` with `.pdf` or `.gif` as `profileImage` | **400** |
| **Image Larger Than 2 MB** | `POST /api/auth/register` | `form-data` with JPG/PNG file > 2 MB | **413** |
| **Duplicate Registration** | `POST /api/auth/register` | `form-data` using an already registered `email` | **409** |
| **Successful Login** | `POST /api/auth/login` | `raw JSON`: `{"email": "...", "password": "..."}` | **200** |
| **Incorrect Password** | `POST /api/auth/login` | `raw JSON` with wrong `password` | **401** |
| **6th Login Within 15 Mins** | `POST /api/auth/login` | Send 6 consecutive login requests | **429** |
| **Missing JWT Token** | `GET /api/student/profile` | No `Authorization` header | **401** |
| **Student Accessing Admin** | `GET /api/admin/students` | Header: `Authorization: Bearer <STUDENT_TOKEN>` | **403** |
