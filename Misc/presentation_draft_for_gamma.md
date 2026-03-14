# EduSafe: A Unified Platform for School Disaster Preparedness

A presentation by Sukhmani, mentored by [Your Mentor's Name].

---

## The Problem: A Critical Gap in School Safety

**The Reality in India:**
- Schools lack structured, digital systems for disaster management education.
- Paper-based guidelines are rarely integrated into the curriculum.
- Students and staff are often unprepared for regional emergencies like earthquakes, floods, and fires.

**Why It Matters:**
- Lack of preparedness leads to panic, chaos, and increased risk of injury during real emergencies.
- Manual drills are infrequent, inconsistent, and offer no way to track performance or improvement.

**Supporting Facts:**
- India has a high disaster vulnerability index (NDMA).
- Studies show low disaster awareness in schools despite national guidelines.
- The UN (UNDRR) recommends integrating disaster risk reduction directly into education.

---

## Our Vision & Mission

**Our Vision:**
To create a culture of preparedness and safety in every school across India.

**Our Mission:**
To build EduSafe, a scalable and engaging digital platform that empowers students and staff with the life-saving knowledge and skills needed to respond confidently during emergencies. We aim to make disaster education an active, integrated part of the school experience.

---

## Project Objectives

1.  **Develop a Multi-Platform Application:** Create an interactive and user-friendly platform for both students (mobile) and administrators (web).
2.  **Deliver Engaging Content:** Offer interactive learning modules and quizzes focused on region-specific disasters.
3.  **Simulate Real-World Scenarios:** Implement a virtual drill system to provide practical, hands-on training.
4.  **Drive Engagement with Gamification:** Use points, badges, and leaderboards to motivate students and make learning enjoyable.
5.  **Empower Administrators:** Provide a powerful dashboard for content management, drill scheduling, and real-time preparedness tracking.
6.  **Enable Instant Communication:** Build a robust notification system for broadcasting alerts and emergency information.

---

## The Solution: The EduSafe Platform

An integrated ecosystem for total school preparedness.

**1. Student Mobile App (React Native):**
- Access learning modules & take quizzes.
- Participate in live, step-by-step virtual drills.
- Earn points and badges, and climb the leaderboard.
- Receive critical alerts and notifications.

**2. Admin Web Dashboard (React):**
- Create and manage educational content (modules & quizzes).
- Design and schedule virtual drills.
- Monitor student progress and school-wide preparedness scores.
- Broadcast alerts to all users.

**3. Backend API (Node.js & Express):**
- The central nervous system connecting the apps.
- Manages authentication, data, drill logic, and notifications.

---

## Technology Stack

**Frontend (Student App):**
- React Native & Expo

**Frontend (Admin Dashboard):**
- React (Vite)
- Tailwind CSS

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB (with Mongoose)

**Authentication:**
- JSON Web Tokens (JWT)

**Testing:**
- Jest & Supertest

**Deployment:**
- Vercel (Frontend), Render/Railway (Backend), MongoDB Atlas

---

## System Architecture: The Backend Engine

A robust and scalable foundation built on Node.js.

**Core Components:**
- **Express.js Server:** Manages all API routes, requests, and responses.
- **MongoDB & Mongoose:** Provides a flexible NoSQL database for storing all application data, from users and content to drill events and points.
- **Middleware:**
    - **Security:** `helmet` for protection against common vulnerabilities.
    - **CORS:** Enables communication between the frontend and backend.
    - **Rate Limiting:** Prevents API abuse.
- **JSON Web Tokens (JWT):** Ensures secure, stateless authentication for all users.

**Key Database Models:**
- `User`: Stores user profiles, roles (student, admin), and points.
- `Module` & `Quiz`: Defines the educational content.
- `Attempt`: Tracks student quiz submissions and scores.
- `Drill` & `DrillRun`: Manages drill definitions and active user sessions.
- `DrillEvent`: Logs every action taken during a drill for analysis.
- `PointsTxn` & `UserBadge`: Powers the gamification system.

---

## Feature Deep Dive: Core Functionality

**1. Secure Authentication:**
- **Registration:** Separate, secure flows for students and admins (using a secret key).
- **Login:** Generates a secure JWT token valid for 7 days.
- **Role-Based Access Control:** Middleware protects all admin-only routes, ensuring students cannot access sensitive functions.

**2. Content Management (Admin):**
- Admins can create, update, and publish educational modules.
- A flexible quiz builder allows for multiple-choice questions.
- Content is linked, so a module can have an associated quiz.

**3. Gamification Engine:**
- **Points System:** Users are automatically awarded points for completing quizzes and participating in drills.
- **Badges:** Unique badges are granted for achieving milestones (e.g., "First Quiz Completed," "Drill Participant").
- **Leaderboard:** A public API endpoint ranks students by their total points, fostering friendly competition.

---

## Feature Deep Dive: Virtual Drill Simulation

A step-by-step interactive training experience.

**Drill Lifecycle:**
1.  **Creation (Admin):** An admin designs a drill, defining its name, hazard type (e.g., 'fire'), and a sequence of steps.
2.  **Assignment (Admin):** The admin assigns the drill to users, which sends out a push notification to alert them.
3.  **Start (Student):** A student starts the drill, creating a `DrillRun` and logging the first event.
4.  **Execution (Student):** The student progresses through each step. The backend logic (`resolveNextStep`) determines the next step based on the student's input or a predefined flow.
5.  **Completion:** Once the final step is completed, the drill is marked as finished, and final points/badges are awarded.

**Technical Implementation:**
- The `DrillRun` model tracks the state of each user's active drill.
- The `DrillEvent` model creates an audit trail of every action for post-drill analysis.

---

## Testing Strategy: Ensuring Quality

A comprehensive testing suite to guarantee a reliable and bug-free backend.

**Frameworks Used:**
- **Jest:** The core testing framework.
- **Supertest:** To make HTTP requests to the Express API and test endpoints.
- **MongoDB-Memory-Server:** To run tests against a real, in-memory MongoDB database without needing an internet connection.

**Test Coverage:**
- **Authentication:** Verified that registration, login, and role protection work as expected.
- **Content Lifecycle:** Tested the complete flow from admin content creation to student quiz submission.
- **Drill Simulation:** Ensured the entire drill lifecycle functions correctly.
- **Notifications & Geofencing:** Confirmed that push notifications are sent and location verification works.

**Outcome:**
- **28 passing tests** across 5 test suites, providing high confidence in the backend's stability.

---

## Project Timeline & Deliverables

**12-Week Work Plan:**
- **Weeks 1-2:** Backend Foundation & Auth
- **Weeks 3-4:** Admin Dashboard - Content Management
- **Weeks 5-6:** Student App - Learning Modules & Quizzes
- **Weeks 7-8:** Drill Simulation Logic & UI
- **Weeks 9-10:** Gamification & Push Notifications
- **Weeks 11-12:** Final Testing, Deployment & Documentation

**Key Deliverables:**
- A fully functional and tested backend API.
- A web-based admin dashboard prototype.
- A cross-platform mobile app prototype for students.
- Complete project report and user manuals.
- A final video demonstration.

---

## Impact & Future Scope

**Potential Impact:**
- **Social:** Significantly improves the safety and preparedness of school campuses.
- **Academic:** Contributes research on the effectiveness of digital tools and gamification in disaster education.
- **Scalability:** Provides a low-cost, easy-to-deploy solution for schools across India.

**Future Enhancements:**
- **Advanced Analytics:** Deeper insights into drill performance, identifying bottlenecks.
- **Real-time Communication:** Live chat features for use during an actual emergency.
- **AI-Powered Content:** Use AI to generate region-specific disaster scenarios.
- **Parent/Guardian Portal:** Allow parents to track their child's progress and receive alerts.

---

## Thank You & Questions
