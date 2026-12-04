# Doctor & Medical Student Verification Module

## 1. Project Overview

The Doctor & Medical Student Verification Module is a full-stack web application designed to manage the submission, review, and tracking of verification requests for doctors and medical students.

The application provides an applicant interface for submitting personal, academic, and professional details with supporting documents. It also provides an administrative and reviewer interface for examining applications, managing verification statuses, and recording review activities.

## 2. Key Features

### Applicant Features
- User registration and login.
- Doctor and medical student verification workflows.
- Submission of personal, academic, and professional information.
- Upload of supporting verification documents.
- View submitted verification requests and their current status.
- View verification request details and history.
- Upload additional documents when requested.
- Update and resubmit verification information.

### Admin and Reviewer Features
- Role-based access for ADMIN and REVIEWER accounts.
- Reviewer verification queue.
- Application filtering, searching, and pagination.
- Verification request detail view.
- Start the review process.
- Approve or reject verification requests.
- Request additional information from applicants.
- Maintain reviewer activity and verification history.

### Security Features
- JWT-based authentication.
- Role-based authorization.
- Applicant ownership validation.
- Password hashing using bcrypt.
- Backend request validation.
- Protected document access.
- Server-side verification status transition validation.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend build tool | Vite |
| Backend | Node.js |
| Backend framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password security | bcrypt |
| File uploads | Multer |
| API documentation | Swagger UI and OpenAPI 3.0 |
| API testing | Postman |
| Automated testing | Node.js Test Runner |

## 4. System Architecture

The application follows a layered full-stack architecture.

```text
React Frontend
      |
      v
Express REST API
      |
      v
Authentication and Authorization
      |
      v
Request Validation
      |
      v
Controllers
      |
      v
Services
      |
      v
Repositories
      |
      v
MongoDB Database
```

### Architecture Components

- **Frontend:** Provides applicant forms, verification status screens, and reviewer dashboard interfaces.
- **Routes:** Define API endpoints and connect requests to the appropriate controllers.
- **Middleware:** Handles authentication, role authorization, and document uploads.
- **Controllers:** Process incoming requests and generate API responses.
- **Services:** Implement application and verification business logic.
- **Repositories:** Handle database access operations.
- **Models:** Define MongoDB document structures using Mongoose.

## 5. Project Folder Structure

```text
doctor-verification/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Login.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── swagger.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   ├── seed/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── uploads/
│   ├── index.js
│   └── package.json
│
├── postman/
│   ├── MedVerify API.postman_collection.json
│   └── MedVerify.postman_environment.json
│
├── SOLUTION_DESIGN.md
└── README.md
```

The `uploads/` directory is created automatically by the upload middleware when required.

## 6. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB running locally or an accessible MongoDB connection
- Git (optional)
- Visual Studio Code (recommended)

### Step 1: Clone or Extract the Project

Open the project directory in Visual Studio Code.

### Step 2: Install Backend Dependencies

Open a terminal:

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server/` directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the example values with your actual MongoDB connection string and a secure JWT secret.

Do not commit `.env` files or expose credentials.

### Step 4: Start the Backend

From the `server/` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

The backend connects to MongoDB during startup.

### Step 5: Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Vite displays the local frontend URL in the terminal, usually:

```text
http://localhost:5173
```

### Optional Frontend API Configuration

The frontend uses the following default API base URL:

```text
http://localhost:5000/api
```

To configure another backend URL, create a `.env` file inside `client/`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 7. Database Design

The application uses MongoDB with Mongoose models.

### User Model

Stores:
- Full name
- Email address
- Hashed password
- User role
- Account activation status
- Creation and update timestamps

Supported roles:

- USER
- REVIEWER
- ADMIN

Newly registered accounts receive the USER role by default.

### Verification Request Model

Stores:
- Applicant user reference
- Verification type
- Verification status
- Personal details
- Academic details
- Professional details
- Contact details
- Submitted document metadata
- Reviewer information
- Reviewer comments
- Creation and update timestamps

Supported verification types:

- DOCTOR
- MEDICAL_STUDENT

### Verification History Model

Records verification activities, including:
- Verification request reference
- Actor user reference
- Action performed
- Previous status
- New status
- Reason or reviewer comment
- Activity timestamp

### Institution Model

Stores:
- Institution name
- Institution type
- Location
- Identifiers
- Alternative names
- Active status

Supported institution types include:

- COLLEGE
- UNIVERSITY
- HOSPITAL
- MEDICAL_COUNCIL
- OTHER

## 8. Verification Status Lifecycle

The application implements server-side verification status transition rules.

| Current Status | Allowed Next Status |
|---|---|
| PENDING | UNDER_REVIEW |
| UNDER_REVIEW | NEEDS_MORE_INFO |
| UNDER_REVIEW | VERIFIED |
| UNDER_REVIEW | REJECTED |
| NEEDS_MORE_INFO | PENDING |
| VERIFIED | EXPIRED |

Additional statuses include NOT_VERIFIED and EXPIRED.

Invalid status transitions are rejected by the backend.

A rejected request is retained with its history. Reapplication after rejection creates a new verification request rather than changing the rejected request back to PENDING.

## 9. API Documentation

The backend provides interactive API documentation using Swagger UI and OpenAPI 3.0.

After starting the backend, open:

```text
http://localhost:5000/api-docs
```

The documentation covers the following API groups:

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |

### Applicant Verification

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/verifications` | Submit a verification request |
| GET | `/api/verifications/me` | Get logged-in user's requests |
| GET | `/api/verifications/:id` | Get verification details |
| PATCH | `/api/verifications/:id` | Update a verification request |
| GET | `/api/verifications/:id/history` | Get verification history |
| POST | `/api/verifications/:id/documents` | Upload additional documents |
| GET | `/api/verifications/:id/documents/:documentId` | Access a verification document |

### Admin and Reviewer

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/verifications` | Retrieve reviewer queue |
| GET | `/api/admin/verifications/:id` | Retrieve request details |
| POST | `/api/admin/verifications/:id/start-review` | Start review |
| POST | `/api/admin/verifications/:id/approve` | Approve a request |
| POST | `/api/admin/verifications/:id/reject` | Reject a request |
| POST | `/api/admin/verifications/:id/request-info` | Request additional information |

### Institutions

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/institutions` | Retrieve active institutions |

### Health Check

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend availability |

Protected endpoints require a valid JWT Bearer token.

Swagger provides an Authorize option for entering the token.

## 10. Document Upload

The application uses Multer for document uploads.

Supported document types:

- PDF
- JPG
- JPEG
- PNG

Upload restrictions:
- Maximum file size: 5 MB per file.
- Maximum number of files per upload: 5.
- Uploaded files are assigned unique stored filenames.
- Document metadata is maintained in the verification request.
- Document access is protected through authentication and authorization checks.

## 11. Testing

### Automated Tests

The backend uses the built-in Node.js test runner.

Run the tests from the `server/` directory:

```bash
npm test
```

The verification status tests cover:

1. PENDING can transition to UNDER_REVIEW.
2. UNDER_REVIEW can transition to VERIFIED.
3. PENDING cannot transition directly to VERIFIED.
4. REJECTED cannot transition to PENDING.

The project test run completed with **5 tests passed and 0 failures** in the development environment.

### API Testing

Postman is used for API testing.

The Postman collection and environment files are available inside the `postman/` directory.

Swagger UI also supports interactive API exploration and testing.

## 12. Security and Access Control

The application implements:

- JWT authentication for protected routes.
- Role-based access for administrative and reviewer operations.
- Applicant ownership checks for verification requests.
- Password hashing using bcrypt.
- Server-side validation.
- Secure document retrieval.
- Verification status transition validation.
- Reviewer activity history.

Sensitive configuration values must be maintained in environment variables.

## 13. Available Backend Commands

Run these commands inside the `server/` directory.

| Command | Purpose |
|---|---|
| `npm install` | Install backend dependencies |
| `npm run dev` | Start backend server |
| `npm start` | Start backend server |
| `npm test` | Run automated tests |
| `npm run seed` | Run institution seed script |

Run these commands inside the `client/` directory.

| Command | Purpose |
|---|---|
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build frontend for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

## 14. Implementation Phases

The project follows six implementation phases:

1. Database models, verification status model, and institution seed data.
2. Applicant verification APIs and backend validation.
3. React verification forms and applicant status interface.
4. Reviewer APIs and administrative dashboard.
5. Audit history, duplicate handling, authorization, and edge-case handling.
6. Automated tests, API documentation, cleanup, and README documentation.

## 15. Conclusion

The Doctor & Medical Student Verification Module provides a structured application workflow for submitting, reviewing, and tracking professional and academic verification requests.

The implementation combines a React frontend, Express backend, MongoDB database, JWT authentication, role-based access control, document handling, reviewer workflows, audit history, automated testing, and interactive API documentation.

The application is designed to support a transparent and organized verification process while maintaining controlled access to applicant information and uploaded documents.

---

**Project:** Doctor & Medical Student Verification Module  
**Frontend:** React.js and Vite  
**Backend:** Node.js and Express.js  
**Database:** MongoDB  
**API Documentation:** Swagger UI / OpenAPI 3.0