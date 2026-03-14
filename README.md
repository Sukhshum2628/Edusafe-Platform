# EduSafe - AI-Powered Disaster Preparedness Platform 🛡️

EduSafe is a high-impact, full-stack safety platform designed for schools and institutions. It combines **AI Vision (Gemini 2.5 Flash)**, **Real-time IoT-style monitoring**, and **Mobile Physics Sensors** to create a robust environment for life-saving disaster drills.

## 🚀 Live Demo
- **Web Admin:** [https://edusafe-613b7.web.app](https://edusafe-613b7.web.app)
  - *Recruiter Note: Utilize the **"Enter as Guest"** button on the login page for instant read-only access.*

---

## 🏗️ Architecture
The platform is built as a synchronized ecosystem:
1.  **Backend (Node.js/Express):** High-concurrency API with Socket.IO for real-time emergency overlays and a physics-based verification engine.
2.  **Mobile App (React Native/Expo):** A sensor-heavy companion that uses GPS, Accelerometers, and AI Vision to verify student safety during drills.
3.  **Admin Dashboard (React/Vite/TS):** A command center for real-time drill monitoring, AI-assisted drill generation, and global risk analysis.

---

## ✨ Key Features

### 1. AI-Powered Verification 🤖
- **AI Vision (Gemini 2.5 Flash):** Integrated task-scoped verification. Students must photograph specific safety objects (e.g., Fire Extinguishers) which are analyzed by AI to confirm successful drill steps.
- **AI Drill Generator:** Admin-facing tool that generates comprehensive, context-aware drill steps based on specific hazard types and school configurations.

### 2. Physics-Based Safety Verification 📐
A custom server-side engine evaluates mobile sensor data to prevent drill falsification:
- **Motion Verification:** Uses G-force data (Accelerometer) to confirm "Drop, Cover, and Hold on" actions.
- **Displacement Logic:** Uses GPS speed and timestamps to ensure students actually evacuated rather than staying stationary.
- **Stillness Check:** Verifies students remain safe during post-impact phases.

### 3. Real-Time Emergency Mode 🚨
- **Socket.IO Integration:** Admins can trigger a "Global Emergency" that instantly locks student apps with a high-vibration alert, forced alarm audio, and safe-zone guidance.
- **Geofence Safe Zones:** Visual navigation (Leaflet/OSM) guides users to the nearest validated Muster Point.

### 4. Interactive Monitoring 🌍
- **Premium Global Risk Map:** Displays real-time disaster data (Earthquakes, Floods, Wildfires) using a professional "Voyager" map theme.
- **Live Drill Monitor:** Watch students move toward safe zones in real-time during active simulations.

---

## 🛠️ Tech Stack

### Backend & AI
- Node.js, Express, MongoDB (Mongoose)
- **AI:** Google Gemini 2.5 Flash API
- **Real-time:** Socket.IO, RTDB (Firebase)
- **Security:** JWT, Bcrypt, Helmet, Express-Rate-Limit

### Mobile App
- React Native (Expo SDK 54)
- **Sensors:** Accelerometer, GPS (Expo Location), CameraView
- **Maps:** Leaflet via WebView (Keyless & Key-agnostic)
- **Navigation:** React Navigation v7

### Admin Dashboard
- React 19, Vite, TypeScript
- **Styling:** Tailwind CSS, Framer Motion (Animations)
- **Maps:** Leaflet, OpenStreetMap (Premium Voyager Theme)
- **Charts:** Lucide-React, React-CountUp

---

## 💻 Installation

### 1. Backend & Web
```bash
# Clone the repository
git clone https://github.com/YourUsername/EduSafe-Platform.git
cd EduSafe-Platform

# Install root & admin dependencies
npm run install:all

# Run development suite (Backend + Admin)
npm run start:all
```

### 2. Mobile App
```bash
cd edusafe-app
npx expo start
```

---

## 📄 License & Development
Developed in 2026. This project is optimized for high-reliability environments and demonstrates expertise in AI integration, mobile sensor logic, and real-time dashboarding.
