# EduSafe - Disaster Preparedness Platform

EduSafe is a comprehensive platform designed to help educational institutions manage disaster preparedness. It provides tools for creating educational content, designing and running virtual drills, and monitoring real-time disaster information.

This repository contains the Node.js backend and the React-based admin dashboard frontend.

---

## Tech Stack

**Backend:**
- Node.js, Express.js
- MongoDB with Mongoose
- JSON Web Tokens (JWT) for Authentication
- Key libraries: `bcryptjs`, `cors`, `dotenv`, `helmet`, `express-rate-limit`

**Frontend (Admin Dashboard):**
- React, Vite, TypeScript
- Tailwind CSS
- React Router for routing
- TanStack Query (React Query) for data fetching and state management
- Key libraries: `axios`, `leaflet`, `react-leaflet`, `react-countup`, `aos`

---

## Getting Started

### 1. Backend Setup

The backend server is located in the root directory.

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Configure Environment:**
    -   Create a `.env` file in the root directory by copying the `.env.example` file.
    -   Fill in the required values:
        -   `MONGO_URI`: Your MongoDB connection string.
        -   `JWT_SECRET`: A long, random string for signing tokens.
        -   `ADMIN_SETUP_KEY`: A secret key required to register the first admin user.

3.  **Run the Server:**
    ```bash
    npm run dev
    ```
    The backend will be running at `http://localhost:5000`.

### 2. Frontend Setup

The admin dashboard is located in the `/admin-dashboard` directory.

1.  **Navigate to the directory:**
    ```bash
    cd admin-dashboard
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Run the Development Server:**
    ```bash
    npm run dev
    ```
    The frontend will be running at `http://localhost:5173` (or another port if 5173 is in use).

---

## Features Implemented

### Backend

-   **Authentication:** JWT-based authentication for students and admins. Secure admin registration using a setup key.
-   **Content Management (CRUD):** Full Create, Read, Update, and Delete functionality for Modules and Quizzes.
-   **Drill Management (CRUD):** Full Create, Read, Update, and Delete functionality for Drill Templates, including a complex step-based editor logic.
-   **Drill History:** Endpoints to track and retrieve drill runs and their associated event timelines.
-   **Geofencing:** Endpoints for creating and listing geofenced zones (e.g., muster points).
-   **Statistics & Feeds:**
    -   An endpoint to provide aggregate statistics for the dashboard (`/api/admin/stats`).
    -   A public-facing endpoint for a simulated live disaster feed (`/api/disasters/live`).
-   **Contact Form:** An endpoint to receive and store messages from the "Contact Us" form.

### Admin Dashboard (Frontend)

-   **Complete UI/UX Redesign:** The entire dashboard has been redesigned based on a professional template, featuring a new color scheme, modern typography, and a top navigation bar layout.
-   **Dynamic & Interactive UI:**
    -   **Animated Stats:** The dashboard homepage features animated counters for key metrics.
    -   **Scroll Animations:** Content cards and titles gracefully fade in on scroll.
-   **Authentication:** A full login flow that connects to the backend and manages the user's session. All pages are protected.
-   **Content Management:**
    -   Pages to list, create, edit, and delete Modules.
    -   Pages to list, create, edit, and delete Quizzes.
    -   Functionality to link a Quiz to a Module.
-   **Drill Simulation Management:**
    -   A page to list all Drill Templates.
    -   A powerful Drill Editor to create and modify drills with multiple, re-orderable steps of different types ('info', 'question').
    -   A page to view the history of all drill runs.
    -   A detail page to view the specific event timeline of a single drill run.
-   **Embedded Interactive Map:** The dashboard homepage features an interactive map that displays:
    -   Admin-created geofenced zones (e.g., muster points).
    -   A "real-time" (simulated) feed of disaster events.
-   **Auxiliary Pages:** Includes fully styled "About Us" and "Contact Us" pages.

---

## Key API Endpoints

-   `POST /api/auth/register`
-   `POST /api/auth/login`
-   `POST /api/contact`
-   `GET /api/disasters/live`

**Admin Endpoints (require Auth):**
-   `GET /api/admin/stats`
-   `GET, POST /api/admin/modules`
-   `GET, PUT, DELETE /api/admin/modules/:id`
-   `GET, POST /api/admin/quizzes`
-   `GET, PUT, DELETE /api/admin/quizzes/:id`
-   `GET, POST /api/admin/drills`
-   `GET, PUT, DELETE /api/admin/drills/:id`
-   `GET /api/admin/drill-runs`
-   `GET /api/admin/drill-runs/:runId`
-   `GET, POST /api/admin/zones`
