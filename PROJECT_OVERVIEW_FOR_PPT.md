# VidyaBridge — Smart School Management & Early Intervention Assistant

## 1. Executive Summary
**VidyaBridge** is a unified, mobile-ready Progressive Web App (PWA) for **K-12 school management, academic transparency, and early student intervention**. Built with a cosmic dark indigo/violet UI and an animated AI mascot, it connects **Parents, Teachers, and Students** in real time while breaking language barriers through **AI-powered Kannada, Hindi, and English translation and progress guidance**.

---

## 2. Core Problem Solved
- **Fragmented School Communication**: Notices, attendance, marks, and homework are often scattered across paper diaries and unorganized chat groups.
- **Language Barriers for Parents**: Many parents are more comfortable reading updates in **Kannada (ಕನ್ನಡ)** or **Hindi (हिन्दी)** than English.
- **Delayed Academic Intervention**: Falling attendance or subject score dips often go unnoticed until end-of-term exams.
- **Data Privacy & Student Isolation**: Student records need isolated, structured storage rather than mixing sensitive remarks together.

---

## 3. User Roles & Key Features

### A. Public Overview Dashboard (Before Login)
- **7-Section Top Menu**: Notice Board, Class Timetable, Remark, Event Calendar, Score, Attendance, Assignment.
- **Live Campus Snapshot**: Overall attendance rate, active student count, active assignments, and live daily teacher substitutions.
- **Hero + Floating Robot Mascot**: Cosmic indigo/violet design with quick **Get Started** and **Install App (PWA)** controls.

### B. Secure Role-Based Authentication (Gmail + 2-Step Verification)
- **Role Selection**: Parent, Teacher, or Student portals.
- **Sign In / Create Account**: Email + password hashed with Node `crypto.scryptSync` + salt.
- **2-Step Verification (6-Digit OTP)**: Time-limited verification code before issuing a session token.

### C. Parent Portal
- **Child Performance & Attendance Overview**: Real-time score averages, attendance percentages, and multi-child switching.
- **1-Click Multilingual AI Assistant (Gemini API)**:
  - Translates school notices and teacher remarks into **Kannada (ಕನ್ನಡ)**, **Hindi (हिन्दी)**, or **English**.
  - Streaming AI Intervention Assistant grounded in the child's actual scores, attendance, remarks, and assignments, offering actionable home study steps.
- **Faculty Directory & Direct Contact**: View teacher qualifications, office hours, one-tap phone calling, or send Portal / Phone Callback / WhatsApp inquiries.

### D. Teacher Command Center
- **Students & Isolated Storage Vaults (`data/students/<id>.json`)**: Enroll new students, search by name/roll number, and inspect/update each student's dedicated record file.
- **Teacher Data Entry Hub**: Enter exam marks, submit bulk daily class roll call, publish notices, post assignments, and schedule school events.
- **Teacher Substitution Manager**: Assign substitute teachers for absent faculty—updates reflect automatically on the school Timetable.
- **Parent Inbox**: Review callback requests and messages from parents.

### E. Student Portal
- Focused **7-item academic menu** (Notice Board, Class Timetable, Remark, Event Calendar, Score, Attendance, Assignment) with interactive assignment completion toggling.

---

## 4. Technical Architecture & Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, Lucide React icons.
- **Backend**: Node.js + Express (`server.ts`) serving REST APIs and Server-Sent Events (SSE) AI streaming.
- **AI Engine**: `@google/genai` SDK (`gemini-4-hydrogen`) running server-side with `GEMINI_API_KEY`.
- **Storage**: Core school database (`data/school_core.json`) + isolated per-student JSON storage vaults (`data/students/*.json`).
- **Installable PWA**: `vite-plugin-pwa` with Web App Manifest, Workbox service worker, offline indicator, and mobile/desktop install support.

---

## 5. Suggested Slide Deck Structure (8–10 Slides)
1. **Title Slide**: VidyaBridge — Smart School Management & Intervention Assistant
2. **Problem Statement**: Communication gaps, language barriers, and late intervention
3. **Solution Overview**: Unified portal for Public Overview, Parents, Teachers, and Students
4. **System Architecture**: React + Tailwind SPA, Express API, Isolated Student Vaults, Gemini AI
5. **Security & Authentication**: Role-based portals with scrypt password hashing + 6-digit 2-Step Verification
6. **Parent Empowerment & Multilingual AI**: Kannada / Hindi / English translation + AI study intervention
7. **Teacher Command Center**: Per-student storage vaults, bulk attendance, marks entry, and live substitutions
8. **Student Experience & Live Timetable**: Clean 7-item navigation and assignment tracking
9. **PWA & Mobile Accessibility**: Installable offline-ready web app for Android, iOS, and Desktop
10. **Impact & Future Roadmap**: Cloud database scaling, push notifications, and school-wide analytics
