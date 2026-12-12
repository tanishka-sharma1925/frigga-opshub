# Frigga OpsHub

**A MERN-based Operations Management Dashboard**
> **Note:** Frigga OpsHub is an independent project developed as part of the Frigga Cloud Labs MERN Practical Assessment. It is not an official Frigga Cloud product.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-blue?logo=vercel)](https://frigga-opshub.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render)](https://frigga-opshub-api.onrender.com)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas-green?logo=mongodb)](https://www.mongodb.com/atlas)

**Live Application:** https://frigga-opshub.vercel.app

**Backend API:** https://frigga-opshub-api.onrender.com

**Backend Health Check:** https://frigga-opshub-api.onrender.com/api/health

**GitHub Repository:** https://github.com/tanishka-sharma1925/frigga-opshub

---

## Overview

Frigga OpsHub is a full-stack operations management platform designed to provide centralized visibility into services, incidents, deployments, alerts, and operational activities.

The application helps users monitor infrastructure health, track operational issues, review deployments, and maintain a chronological record of important events through a centralized dashboard.

It includes guest access for viewing operational information and administrator authentication for protected management operations.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Live Application and Deployment](#live-application-and-deployment)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Project Structure](#project-structure)
- [Backend API](#backend-api)
- [Authentication and Authorization](#authentication-and-authorization)
- [Installation and Setup](#installation-and-setup)
- [Testing and Verification](#testing-and-verification)
- [AI-Assisted Development Using Code0](#ai-assisted-development-using-code0)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Features

### 1. Dashboard

- Overview of key operational metrics.
- Total registered services.
- Open incident statistics.
- Active deployment statistics.
- Active alert statistics.
- Service health distribution.
- Deployment overview.
- Recent incidents and operational activity.

### 2. Services Management

- View registered services.
- Monitor service health status.
- Track service owners and environments.
- View technology stacks.
- Search and filter services.
- Create, update, and delete service records.

### 3. Incident Management

- Track operational incidents.
- View incident severity and priority.
- Monitor incident status.
- Identify affected services.
- View assigned engineers.
- Search and filter incidents.
- Create, update, and delete incident records.

### 4. Deployment Management

- View deployment records.
- Track deployment versions and environments.
- Monitor deployment status.
- Create, update, and delete deployment records.

### 5. Alert Management

- View operational alerts.
- Track alert severity and categories.
- Monitor alert status.
- Identify related services.
- Search and filter alerts.
- Create, update, and delete alert records.

### 6. Activity Log

- Chronological record of operational events.
- Activity statistics by category.
- Search activity records.
- Filter activities by category.
- Automatic activity logging for service, incident, deployment, and alert operations.
- Read-only activity API to preserve audit records.

### 7. Authentication and Access Control

- Guest access using a user-provided name.
- Administrator account registration using name, email, and password.
- Administrator login using registered credentials.
- JWT-based authentication.
- Role-based authorization for protected backend operations.

---

## Live Application and Deployment

The application is deployed using the following services:

| Component | Platform | Responsibility |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the Node.js and Express API |
| Database | MongoDB Atlas | Stores application data |

**Live Frontend:** https://frigga-opshub.vercel.app

**Backend API:** https://frigga-opshub-api.onrender.com

**Backend Health Check:** https://frigga-opshub-api.onrender.com/api/health

### Deployment Architecture

```text
                   User 
                    |
                    v
          Vercel - React Frontend
                    |
               HTTPS / REST
                    |
                    v
          Render - Express Backend
                    |
            Authentication
            and Authorization
                    |
                    v
                 Mongoose
                    |
                    v
             MongoDB Atlas
```

The deployed frontend communicates with the Render backend through REST API requests. The backend processes requests and interacts with MongoDB Atlas for persistent storage.

---

## Application Screenshots

### Dashboard

Centralized overview of service health, incidents, deployments, and alerts.

![Frigga OpsHub Dashboard](screenshots/dashboard.png)

### Services

Monitor registered services, owners, environments, technology stacks, and health status.

![Services Management](screenshots/services.png)

### Incidents

Track operational incidents, severity, priority, status, and assigned engineers.

![Incident Management](screenshots/incidents.png)

### Activity Log

View operational events through a chronological activity timeline with category statistics and filtering.

![Activity Log](screenshots/activity.png)

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Deployment | Vercel, Render, MongoDB Atlas |
| Development Tools | VS Code, Code0, Git, GitHub |

---

## Project Architecture

The application follows a client-server architecture.

### Frontend

- Built using React and Vite.
- Provides the dashboard and operational management pages.
- Communicates with backend services through API calls.
- Handles navigation, user access modes, search, and filtering.

### Backend

- Built using Node.js and Express.js.
- Provides REST API endpoints.
- Handles authentication and authorization.
- Processes operational data and business logic.
- Generates activity records for operational events.

### Database

- MongoDB Atlas stores application data.
- Mongoose provides schema definitions, validation, and database operations.
- Separate models represent users, services, incidents, deployments, alerts, and activities.

### Architecture Flow

```text
             User
              |
              v
      React Frontend
         (Vite)
              |
              v
       REST API Calls
              |
              v
      Express Backend
              |
      Authentication
      & Authorization
              |
              v
         Controllers
              |
              v
          Mongoose
              |
              v
        MongoDB Atlas
```

---

## Project Structure

```text
frigga-opshub/
│
├── client/
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Services.jsx
│       │   ├── Incidents.jsx
│       │   ├── Deployments.jsx
│       │   ├── Alerts.jsx
│       │   └── Activity.jsx
│       │
│       ├── services/
│       │   └── api.js
│       │
│       ├── App.jsx
│       ├── App.css
│       └── theme.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── services.png
│   ├── incidents.png
│   └── activity.png
│
├── .gitignore
└── README.md
```

---

## Backend API

The backend exposes the following REST API routes:

| Endpoint | Description |
|---|---|
| `/api/auth/register` | Register an administrator account |
| `/api/auth/login` | Authenticate an administrator |
| `/api/services` | Service operations |
| `/api/incidents` | Incident operations |
| `/api/deployments` | Deployment operations |
| `/api/alerts` | Alert operations |
| `/api/activities` | Activity records |
| `/api/health` | Backend health check |

The service, incident, deployment, and alert resources support their implemented management operations, including creating, retrieving, updating, and deleting records.

### Activity API

The Activity API supports:

- `GET /api/activities` – Retrieve activity records.
- `GET /api/activities/:id` – Retrieve an activity by ID.

POST, PUT, and DELETE operations are not exposed through the Activity API.

Activity records are generated internally by the corresponding service, incident, deployment, and alert controllers.

---

## Authentication and Authorization

The application provides two access modes.

### Guest Access

- Users can enter their preferred name.
- Guest users can view operational information.
- Guest access does not generate an administrator JWT.
- Protected write operations are unavailable to guests.

### Administrator Access

- Administrators can register using their name, email, and password.
- Administrators authenticate using registered email and password credentials.
- Passwords are verified using bcryptjs.
- JWT tokens are generated after successful authentication.
- Protected backend routes validate authentication and administrator permissions.

Backend authorization is enforced through middleware rather than relying only on frontend visibility controls.

**Assessment demonstration note:** Public administrator registration is enabled for the assessment demo so recruiters can create their own credentials and log in. For production use, account creation should be restricted through invitations or an authorised approval process.

---

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Atlas account or MongoDB connection URI
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/tanishka-sharma1925/frigga-opshub.git

cd frigga-opshub
```

### 2. Install Frontend Dependencies

```bash
cd client

npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server

npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the following configuration:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret
```

Replace the placeholder values with your own configuration.

**Important:** Never upload your `.env` file, database credentials, or authentication secrets to GitHub.

### 5. Start the Backend Server

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 6. Start the Frontend Server

From the `client` directory:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to access Frigga OpsHub.

---

## Testing and Verification

The following development and verification checks were performed:

- Verified backend startup and MongoDB Atlas connectivity.
- Verified required environment variable validation for `JWT_SECRET` and `MONGO_URI`.
- Confirmed successful frontend startup using Vite.
- Verified guest access.
- Verified that the Dashboard loads with operational metrics.
- Verified that the Services and Incidents pages display existing records.
- Verified that the Activity page retrieves and displays existing activity records.
- Tested administrator registration and login.
- Verified administrator management workflows.
- Inspected the Activity API routes to confirm that only GET endpoints remain available.
- Inspected the four resource controllers to confirm that automatic activity logging using `Activity.create()` remains intact.
- Reviewed Git changes and checked for whitespace errors before committing.
- Deployed the React frontend to Vercel and the Express backend to Render.
- Connected the deployed backend to MongoDB Atlas.
- Configured CORS to accept requests from the deployed Vercel frontend.
- Verified the deployed backend health endpoint and service API response.
- Confirmed that the live frontend retrieves operational data from the deployed backend.

---

## AI-Assisted Development Using Code0

Code0 was used as a development assistant during selected stages of the project. It helped with codebase analysis, implementation planning, and targeted code improvements.

Suggested changes were reviewed, and the resulting implementation was independently inspected and verified.

### Activity 1: Project Architecture Analysis

**Objective:** Understand the existing MERN project structure and identify the responsibilities of different application components.

**How Code0 helped:**

- Analyzed the frontend and backend directory structure.
- Identified React pages, API services, Express routes, controllers, and database models.
- Helped understand the relationship between different application modules.

**Independent verification:**

- Reviewed the actual source files.
- Cross-checked the identified routes, models, and frontend pages.

### Activity 2: Source Code Verification

**Objective:** Review the implementation of authentication, API routes, database models, and validation.

**How Code0 helped:**

- Examined JWT authentication and role-based authorization.
- Reviewed API endpoint implementations.
- Identified database models and validation mechanisms.
- Highlighted potential areas for improvement.

**Independent verification:**

- Cross-checked the findings against the actual authentication middleware, controllers, models, and routes.

### Activity 3: Environment Configuration Validation

**Objective:** Improve backend startup validation for required environment variables.

**How Code0 helped:**

- Assisted in implementing environment variable checks.
- Added startup validation for `JWT_SECRET` and `MONGO_URI`.
- Improved handling of missing environment configuration.

**Independent verification:**

- Started the backend using the configured `.env` file.
- Confirmed successful MongoDB Atlas connectivity.
- Verified that the Express server started successfully on port 5000.

### Activity 4: Activity Audit-Log Protection

**Objective:** Make activity records read-only through the Activity API while preserving automatic activity generation.

**How Code0 helped:**

- Assisted in removing POST, PUT, and DELETE activity routes.
- Removed unused activity controller functions.
- Removed the unused frontend `createActivity` API function.

**Independent verification:**

- Reviewed the actual Git diff.
- Confirmed that all four resource controllers retained their internal `Activity.create()` calls.
- Started the application successfully.
- Opened the Activity page and verified that existing activity records were displayed.

---

## Known Limitations

- Guest users have read-only access.
- Administrator authentication is required for protected write operations.
- Public administrator registration is enabled for the assessment demonstration and should be restricted before production use.
- Activity records cannot be directly modified or deleted through the Activity API.
- Some historical activity records may reference related records that are no longer available.

---

## Future Improvements

- Add comprehensive automated frontend and backend tests.
- Improve handling of unavailable related records in activity entries.
- Introduce pagination for large datasets.
- Expand operational analytics and reporting.
- Improve monitoring and error reporting.
- Add more detailed dashboard visualizations.

---

## Repository

**GitHub:** https://github.com/tanishka-sharma1925/frigga-opshub

**Live Application:** https://frigga-opshub.vercel.app

**Backend API:** https://frigga-opshub-api.onrender.com

**Backend Health Check:** https://frigga-opshub-api.onrender.com/api/health

---

**Developed as part of the Frigga Cloud Labs MERN Practical Assessment.**