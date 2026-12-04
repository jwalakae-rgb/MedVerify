
# Doctor & Medical Student Verification Module

## 1. Project Overview

A full-stack web application for submitting, reviewing, and tracking doctor and medical student credential verification requests.

## 2. Technology Stack

- Frontend: React.js with Vite
- Backend: Node.js and Express.js
- Database: MongoDB with Mongoose
- Configuration: dotenv
- Cross-origin requests: cors
- Testing: Node.js test runner and API integration tests

## 3. System Architecture

React frontend
    |
    v
Express REST API
    |
    v
Authentication, authorization and validation
    |
    v
Controllers -> Services -> Repositories
    |
    v
MongoDB models and collections

## 4. Database Design

### Users
Stores or references authenticated user accounts, roles and account status. Passwords must never be stored in plaintext.

### Verification Requests
Stores applicant type, applicant reference, registration or student ID, institution reference, submitted details, status, reviewer feedback, and timestamps.

### Verification History
Stores the request reference, previous status, new status, actor, timestamp, and reason for each status change.

### Institutions
Stores institution name, institution type, location, identifiers where available, and active status.

Use appropriate indexes and uniqueness constraints after confirming the document's duplicate-handling requirements.

## 5. Verification Status Lifecycle

Supported statuses:
- NOT_VERIFIED
- PENDING
- UNDER_REVIEW
- NEEDS_MORE_INFO
- VERIFIED
- REJECTED
- EXPIRED, if required by the final specification

Valid transitions will be enforced on the server. Invalid transitions must return an appropriate error.

## 6. API Design

Applicant endpoints:
- Submit a doctor verification request.
- Submit a medical student verification request.
- View the applicant's own verification requests and status.
- Respond to a request for additional information.

Reviewer endpoints:
- List and filter verification requests.
- View request details.
- Mark a request as under review.
- Request additional information.
- Approve or reject a request with required justification where specified.

Authentication and exact endpoint contracts must be defined before implementation.

## 7. Frontend Components

- Applicant type selector
- Doctor verification form
- Medical student verification form
- Form validation and error messages
- Submission confirmation
- Applicant status page
- Reviewer dashboard
- Review details and action controls

## 8. Security and Authorization

- Enforce authentication on protected endpoints.
- Enforce role-based authorization on reviewer actions.
- Check request ownership when applicants view or update submissions.
- Validate all data on the backend.
- Prevent unauthorized status changes.
- Keep submitted claims separate from verified credentials.
- Store secrets in environment variables and never commit them.

## 9. Audit and Edge Cases

Record status changes with actor, timestamp, previous status, new status, and reason.

Handle duplicate submissions, invalid institution references, missing fields, concurrent review actions, rejected-request resubmission, edits after verification, network failures, and unauthorized access.

## 10. Testing

Test:
- Valid and invalid submissions
- Status transition rules
- Duplicate handling
- Applicant ownership restrictions
- Reviewer authorization
- Approval, rejection, and additional-information workflows
- Database and API error handling

## 11. Implementation Plan

Phase 1: Database models, status model, and sample institution data.
Phase 2: Applicant verification APIs and backend validation.
Phase 3: React verification form and status page.
Phase 4: Reviewer APIs and dashboard.
Phase 5: Audit history, duplicate handling, authorization, and edge cases.
Phase 6: Automated tests, API documentation, cleanup, and README.
