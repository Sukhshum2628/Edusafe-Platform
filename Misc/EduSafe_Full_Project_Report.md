# A MAJOR PROJECT REPORT
# ON
# EduSafe: AI-Enabled Disaster Preparedness & Drill Simulation Platform

**Submitted in partial fulfillment of the requirements for the degree of**
**BACHELOR OF TECHNOLOGY**
**IN**
**COMPUTER SCIENCE AND ENGINEERING**

---

## ACKNOWLEDGEMENT

I would like to express my deepest appreciation to all those who provided me the possibility to complete this report. A special gratitude I give to our project guide, whose contribution in stimulating suggestions and encouragement, helped me to coordinate my project especially in writing this report.

I have strictly followed the guidelines provided by the department and have tried my best to keep the report standard and error-free.

---

## ABSTRACT

Disaster preparedness in educational institutions is a critical yet often overlooked aspect of safety infrastructure. In India, despite high vulnerability to earthquakes, floods, and fires, schools often lack structured, verifiable, and engaging mechanisms to train students. Existing methods rely on manual, infrequent drills that are difficult to track and fail to provide actionable data on preparedness levels.

"EduSafe" is a pioneering digital platform designed to bridge this gap by digitizing the entire lifecycle of disaster management in schools. The system leverages the MERN stack (MongoDB, Express.js, React, Node.js) along with React Native for a cross-platform mobile experience.

Key innovations include:
1.  **Real-Time Monitoring:** Utilizing Socket.IO to provide administrators with a live view of student locations during an emergency.
2.  **Sensor-Based Verification:** Implementing physics-based algorithms using the mobile device's Accelerometer and GPS to verify physical actions (e.g., "Drop, Cover, Hold" or "Evacuation").
3.  **AI Vision Integration:** Integrating Google's Gemini 2.5 Flash API to perform real-time image analysis, allowing students to verify objects (like fire extinguishers) using their camera.
4.  **Gamification:** A robust points and badge system to incentivize student participation.

This report details the system analysis, design, implementation, and testing of EduSafe, demonstrating its potential to transform passive safety guidelines into active, verified muscle memory.

---

## TABLE OF CONTENTS

1.  **CHAPTER 1: INTRODUCTION**
    *   1.1 General Overview
    *   1.2 Motivation
    *   1.3 Problem Statement
    *   1.4 Objectives of the Project
    *   1.5 Project Scope
    *   1.6 Organization of the Report

2.  **CHAPTER 2: LITERATURE REVIEW**
    *   2.1 Disaster Management in India
    *   2.2 Existing Digital Solutions
    *   2.3 Technology Gap Analysis
    *   2.4 Proposed Solution

3.  **CHAPTER 3: SYSTEM ANALYSIS**
    *   3.1 Feasibility Study (Technical, Operational, Economic)
    *   3.2 Requirement Analysis (Functional & Non-Functional)
    *   3.3 Software & Hardware Requirements

4.  **CHAPTER 4: SYSTEM DESIGN**
    *   4.1 System Architecture
    *   4.2 Database Design (ER Diagrams & Schemas)
    *   4.3 Data Flow Diagrams (DFD Level 0, 1)
    *   4.4 Use Case Diagrams

5.  **CHAPTER 5: METHODOLOGY & IMPLEMENTATION**
    *   5.1 Technology Stack Justification
    *   5.2 Module Description (Backend, Admin, Student App)
    *   5.3 Key Algorithms & Logic
    *   5.4 AI & Sensor Integration

6.  **CHAPTER 6: TESTING**
    *   6.1 Test Plan
    *   6.2 Test Cases (Unit, Integration, System)
    *   6.3 Testing Results

7.  **CHAPTER 7: SCREENSHOTS & UI DESCRIPTION**

8.  **CHAPTER 8: CONCLUSION & FUTURE SCOPE**

9.  **REFERENCES**

---

## CHAPTER 1: INTRODUCTION

### 1.1 General Overview
Natural disasters such as earthquakes, floods, and cyclones pose a significant threat to human life and infrastructure. Educational institutions, housing high densities of young students, are particularly vulnerable. The National Disaster Management Authority (NDMA) of India mandates regular safety drills, yet the execution of these drills often suffers from a lack of seriousness, tracking, and feedback.

EduSafe acts as a digital intervention, providing a structured platform where administrators can schedule drills, and students can participate using their smartphones. It moves beyond simple "tick-box" compliance to active, sensor-verified participation.

### 1.2 Motivation
The primary motivation for this project stems from the observation of manual drills in local schools. These drills typically involve a bell ringing and students walking outside. There is no way to verify if a student knows *what* to do if they are alone (e.g., in a restroom) or if they know how to use safety equipment.
Furthermore, the rapid advancement of mobile sensors (GPS, Accelerometers) and AI Vision presents an untapped opportunity to automate and verify these safety protocols without expensive external hardware.

### 1.3 Problem Statement
The current system of disaster preparedness in schools faces several critical issues:
1.  **Lack of Verification:** There is no mechanism to verify if a student actually performed a safety maneuver (like crouching under a table).
2.  **Data Blindness:** Administrators have zero real-time data on how many students have safely reached the muster point during a drill.
3.  **Low Engagement:** Students view drills as a "free period" rather than a life-saving lesson.
4.  **Static Content:** Safety manuals are often outdated and text-heavy, leading to poor retention.

### 1.4 Objectives
*   To design and develop a **centralized dashboard** for school administrators to manage disaster profiles and drills.
*   To build a **mobile application** for students that guides them through disaster scenarios step-by-step.
*   To implement **sensor fusion algorithms** that verify student actions (e.g., detecting stillness via accelerometer).
*   To integrate **Generative AI (Gemini)** to verify environmental safety checks via camera images.
*   To ensure **real-time connectivity** between students and admins during an active drill.

### 1.5 Project Scope
The project encompasses the full software development lifecycle of a cross-platform solution.
*   **Target Audience:** K-12 Schools, Universities, and Corporate Campuses.
*   **Geographical Scope:** Designed for India but applicable globally.
*   **Drill Types:** Initially focused on Earthquake (Drop/Cover/Hold) and Fire (Evacuation/Extinguisher), with an extensible architecture for Flood or Medical drills.

---

## CHAPTER 2: LITERATURE REVIEW

### 2.1 Disaster Management in India
According to the NDMA School Safety Policy (2016), schools are required to conduct mock drills at least once every six months. However, reports indicate that < 30% of schools conduct these effectively. The reliance on manual registers for headcounts results in delays of 15-20 minutes during critical windows.

### 2.2 Existing Digital Solutions
Several apps exist, such as "Sachet" (NDMA) and various weather alert apps.
*   **Limitations:** Most focus on *alerting* (broadcasting warnings) rather than *training* or *simulating*.
*   **Gap:** There are virtually no apps that use the phone's sensors to gamify and verify the drill process itself.

### 2.3 Technology Gap Analysis
| Feature | Traditional Drills | Alert Apps | EduSafe (Proposed) |
| :--- | :--- | :--- | :--- |
| **Notification** | Manual Bell | Push Notification | Push + Socket Overlay |
| **Tracking** | Manual Count | None | Real-time GPS |
| **Verification** | Visual (Human) | None | Sensors + AI Vision |
| **Feedback** | Verbal | None | Instant Scoring |

### 2.4 Proposed Solution
EduSafe proposes a "Human-in-the-loop" AI system. It doesn't replace the teacher but augments them by providing eyes and ears (sensors) on every student's device, ensuring that safety protocols are followed individually.

---

## CHAPTER 3: SYSTEM ANALYSIS

### 3.1 Feasibility Study
*   **Technical Feasibility:** The project uses the MERN stack (MongoDB, Express, React, Node) which is open-source, robust, and scalable. React Native allows for a single codebase for Android and iOS. The required sensors (GPS/Accelerometer) are present in almost all modern smartphones.
*   **Operational Feasibility:** The interface is designed to be intuitive. Admins require only a web browser. Students are digital natives and require minimal training to use the app.
*   **Economic Feasibility:** Being cloud-native and serverless-compatible, the infrastructure costs are minimal (Free tier MongoDB Atlas, Render/Vercel hosting).

### 3.2 Requirement Analysis

#### Functional Requirements
1.  **User Management:** Registration, Login, Role-based access (Student/Admin).
2.  **Drill Management:** Admin can Create, Edit, Publish, and Schedule drills.
3.  **Drill Execution:** Students can start a drill, view steps, and submit evidence.
4.  **Verification:** System must verify evidence (Image/Sensor data) against thresholds.
5.  **Real-Time Tracking:** System must update student locations on the Admin map.
6.  **Gamification:** Award points and badges for successful completion.

#### Non-Functional Requirements
1.  **Performance:** Real-time location updates must have a latency < 2 seconds.
2.  **Scalability:** The backend must handle hundreds of concurrent socket connections.
3.  **Reliability:** The app must work in "degraded mode" if GPS signal is weak.
4.  **Security:** All API routes must be protected via JWT (JSON Web Tokens). Passwords must be hashed (Bcrypt).

---

## CHAPTER 4: SYSTEM DESIGN

### 4.1 System Architecture
The system follows a **Monolithic Client-Server Architecture** with a decoupled Real-Time layer.

*   **Presentation Layer:**
    *   Web Admin: React.js with Tailwind CSS.
    *   Mobile App: React Native with Expo.
*   **Application Layer:**
    *   Node.js runtime with Express.js framework.
    *   Socket.IO for WebSocket handling.
    *   Gemini API Client for AI processing.
*   **Data Layer:**
    *   MongoDB Atlas (Cloud Database).

### 4.2 Database Design (Schema)

**1. User Schema**
*   `_id`: ObjectId
*   `name`: String
*   `email`: String (Unique)
*   `passwordHash`: String
*   `role`: Enum ['student', 'admin']
*   `points`: Number

**2. Drill Schema**
*   `_id`: ObjectId
*   `name`: String
*   `hazardType`: Enum ['fire', 'earthquake']
*   `steps`: Array of Objects
    *   `id`: String
    *   `type`: Enum ['action', 'info']
    *   `verificationType`: Enum ['manual', 'motion', 'ai_vision', 'displacement']
    *   `verificationConfig`: Object { threshold, minDuration }
*   `musterPointZoneId`: Reference(Zone)

**3. DrillRun Schema**
*   `_id`: ObjectId
*   `userId`: Reference(User)
*   `drillId`: Reference(Drill)
*   `status`: Enum ['active', 'completed']
*   `currentStepId`: String
*   `progress`: Object (Logs of completed steps)

**4. DrillEvent Schema (Audit Log)**
*   `_id`: ObjectId
*   `runId`: Reference(DrillRun)
*   `type`: Enum ['step.completed', 'verification.failed']
*   `payload`: Object (Sensor data snapshot)
*   `timestamp`: Date

### 4.3 Data Flow Description
1.  **Drill Creation:** Admin submits form -> API POST `/drills` -> Saved to MongoDB.
2.  **Drill Start:** Admin triggers socket -> Server emits `emergency` -> Mobile App receives event.
3.  **Step Verification:** Mobile App collects Sensor Data -> API POST `/verify` -> Server Logic checks thresholds -> Response (Pass/Fail).

---

## CHAPTER 5: METHODOLOGY & IMPLEMENTATION

### 5.1 Technology Stack
*   **MongoDB:** Chosen for its schematic flexibility. Drills vary wildly in structure; a NoSQL document model allows embedding steps within the drill document efficiently.
*   **Express.js:** Minimalist web framework for Node.js, perfect for building RESTful APIs.
*   **React & React Native:** Allows sharing logic (hooks, utility functions) between the web dashboard and mobile app.
*   **Socket.IO:** chosen over raw WebSockets for its automatic reconnection logic and "Room" abstraction (Admin room vs Student room).

### 5.2 Key Algorithms

#### A. Sensor Verification Logic (`server.js`)
This algorithm runs on the server to validate student claims. It prevents "cheating" by analyzing the raw sensor data sent by the phone.

```javascript
async function verifyStepEvidence(run, step, payload) {
  const config = step.verificationConfig;
  
  // 1. Motion Verification
  if (step.verificationType === "motion") {
    const maxG = payload.maxGForce || 0;
    // Threshold ~1.2G implies active movement/impact
    if (maxG < config.motionThreshold) { 
       return { ok: false, reason: "Movement too low." }; 
    }
  }

  // 2. Displacement Verification
  if (step.verificationType === "displacement") {
     const dist = payload.distanceTraveled;
     if (dist < config.minDistance) {
        return { ok: false, reason: "You haven't moved far enough." };
     }
  }
  
  return { ok: true };
}
```

#### B. AI Vision Integration
We use the **Google Gemini 2.5 Flash** model. The challenge is ensuring the AI knows context.
*   **Technique:** Dynamic Prompt Injection.
*   **Implementation:** The backend checks the `step.verificationPrompt` (e.g., "Is there a fire extinguisher?"). It wraps this in a system prompt: *"You are a Safety Auditor. Analyze the image strictly based on this question..."*. This ensures the AI output is a strict JSON Boolean, not a conversational response.

### 5.3 Module Description

#### Backend Module
*   `server.js`: The entry point. Connects DB, starts HTTP server, and initializes Socket.io.
*   `seed.js`: Database seeder script to populate initial drills and admin users.

#### Mobile App Module
*   `DrillRunScreen.js`: The central "Game Loop". It renders the current step, activates the relevant sensors (Camera/GPS), and blocks navigation until the server verifies the evidence.
*   `EmergencyOverlay.js`: A high-priority component that renders over everything else when a socket event is received, simulating a real emergency takeover.

---

## CHAPTER 6: TESTING

### 6.1 Test Plan
Testing was conducted in three phases:
1.  **Unit Testing:** Testing individual API routes using Postman.
2.  **Integration Testing:** Verifying the data flow between Mobile App -> Server -> Database.
3.  **System Testing:** Simulating a full drill with 1 Admin and multiple Student devices.

### 6.2 Test Cases

| TC ID | Description | Input | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Student Login | Valid Email/Pass | Token returned, Dashboard loads | PASS |
| **TC-02** | Create Drill | Admin Form Data | Drill ID returned, saved to DB | PASS |
| **TC-03** | AI Verification | Photo of Extinguisher | `{ ok: true }` | PASS |
| **TC-04** | AI Verification | Photo of Floor | `{ ok: false, reason: "No extinguisher" }` | PASS |
| **TC-05** | Geofence Check | GPS inside zone | Success Message | PASS |
| **TC-06** | Geofence Check | GPS outside zone | "Outside Zone" Warning | PASS |
| **TC-07** | Emergency Broadcast | Admin clicks button | All phones vibrate/turn red | PASS |

---

## CHAPTER 7: CONCLUSION & FUTURE SCOPE

### 7.1 Conclusion
EduSafe successfully meets its primary objectives. It transforms the abstract concept of "disaster preparedness" into a concrete, measurable, and interactive experience.
*   **Reliability:** The system proved robust in handling sensor data and real-time events.
*   **Engagement:** The gamification elements (points/badges) effectively incentivize students.
*   **Innovation:** The use of Generative AI for verifying safety equipment is a novel approach in this domain.

### 7.2 Future Scope
The project lays a strong foundation for future enhancements:
1.  **Offline Mesh Networking:** Implementing Bluetooth Low Energy (BLE) mesh networks to allow devices to communicate even when cellular networks fail during a disaster.
2.  **Multi-Language Support:** Adding regional languages (Hindi, Tamil, etc.) to the AI prompt generation and UI for broader inclusivity.
3.  **Predictive Analytics:** Using machine learning on the `DrillEvent` logs to predict bottlenecks in school evacuation routes.

---

## REFERENCES

1.  **National Disaster Management Authority (NDMA), Govt of India.** "School Safety Policy Guidelines", 2016.
2.  **React Native Documentation.** https://reactnative.dev/
3.  **Google AI Studio.** "Gemini API Documentation". https://ai.google.dev/
4.  **Socket.IO.** "Real-time bidirectional event-based communication". https://socket.io/docs/v4/
5.  **MongoDB.** "Mongoose Object Modeling for Node.js". https://mongoosejs.com/
