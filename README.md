# TaskFlow Backend API

A scalable RESTful API for task management featuring JWT authentication, OTP-based password recovery, task analytics, filtering, pagination, soft delete, hard delete & restore functionality, and MongoDB integration.

---

## Features

* JWT Authentication (Access & Refresh Tokens)
* OTP-Based Password Reset
* User Profile Management
* Task CRUD Operations
* Task Filtering, Searching & Pagination
* Task Statistics Dashboard
* Soft Delete & Hard Delete & Restore Functionality
* Rate Limiting & Security Middleware
* MongoDB Integration
* Secure Password Hashing with bcrypt
* Email Notifications (send OTP code) using Nodemailer

---

## Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB (Mongoose)
* **Authentication:** JWT (Access + Refresh Tokens)
* **Email:** Nodemailer
* **Validation:** Joi
* **Security:** bcrypt, express-rate-limit, CORS

---

## Installation

```bash
git clone https://github.com/mahmood-mohamed/taskflow-backend.git
cd taskflow-backend
npm install
```

---

## Project Structure
- Feature-Based Modular Architecture

```text
backend/
├── src/
│   ├── DB/
│   │   ├── models/
│   │   └── connection.db.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── validation.middleware.js
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── task/
│   │   └── user/
│   │
│   ├── utils/
│   │   ├── email/
│   │   ├── enum/
│   │   ├── crypt.js
│   │   ├── jwt.js
│   │   ├── otp.js
│   │   └── response.js
│   │
│   ├── app.controller.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Environment Variables

Create a `.env` file based on `.env.example`.

```bash
cp .env.example .env
```

Refer to the `.env.example` file for all required environment variables and configuration values.

---

## Authentication

This API uses JWT Bearer Tokens.

* An `accessToken` is returned after successful login.
* A `refreshToken` is stored as an HttpOnly cookie.
* Include the access token in protected requests.

```http
Authorization: Bearer <accessToken>
```

---

## Rate Limits

| Endpoint                       | Limit                |
| ------------------------------ | -------------------- |
| POST /api/auth/register        | 5 requests / hour    |
| POST /api/auth/login           | 10 requests / 15 min |
| POST /api/auth/forgot-password | 5 requests / 15 min  |
| POST /api/auth/verify-otp      | 5 requests / 15 min  |
| POST /api/auth/resend-otp      | 5 requests / 15 min  |
| POST /api/auth/refresh-token   | 10 requests / 15 min |

---

# API Endpoints

## Authentication

Base Route:

```http
/api/auth
```

### Register

```http
POST /register
```

### Login

```http
POST /login
```

### Forgot Password

```http
POST /forgot-password
```

### Verify OTP

```http
POST /verify-otp
```

### Resend OTP

```http
POST /resend-otp
```

### Reset Password

```http
PATCH /reset-password
```

### Refresh Token

```http
POST /refresh-token
```

---

## Users

Base Route:

```http
/api/users
```

### Get My Profile

```http
GET /me
```

### Logout

```http
POST /logout
```

### Update Profile

```http
PATCH /update-info
```

### Update Password

```http
PATCH /update-password
```

### Delete Account

```http
DELETE /delete-account
```

---

## Tasks

Base Route:

```http
/api/tasks
```

### Get All Tasks

```http
GET /
```

#### Query Parameters

| Parameter | Description                    |
| --------- | ------------------------------ |
| page      | Page number                    |
| limit     | Items per page                 |
| status    | Task status                    |
| priority  | Task priority                  |
| tags      | Filter by tags                 |
| search    | Search by title or description |
| isDeleted | Show soft deleted tasks        |
| sortBy    | Sort field                     |
| sortOrder | asc / desc                     |

### Create Task

```http
POST /
```

### Get Task By ID

```http
GET /:id
```

### Update Task

```http
PATCH /:id
```

### Update Task Status

```http
PATCH /:id/status
```

### Soft Delete Task

```http
DELETE /:id/soft-delete
```

### Restore Task

```http
PATCH /:id/restore
```

### Hard Delete Task

```http
DELETE /:id/hard-delete
```

### Hard Delete All Soft Deleted Tasks

```http
DELETE /hard-delete-all
```

### Get All Tags

```http
GET /tags
```

### Get Task Statistics

```http
GET /stats
```

---

## Error Responses

All errors return a consistent JSON structure.

```json
{
  "success": false,
  "message": "Error description"
}
```

| Status Code | Description                    |
| ----------- | ------------------------------ |
| 400         | Validation Error / Bad Request |
| 401         | Unauthorized                   |
| 403         | Forbidden                      |
| 404         | Resource Not Found             |
| 429         | Too Many Requests              |
| 500         | Internal Server Error          |

---

## Running Locally

```bash
npm install

cp .env.example .env

npm run dev
```

Production:

```bash
npm start
```

---

## License

This project is licensed under the MIT License.
