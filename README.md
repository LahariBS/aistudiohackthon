# VidyaBridge — Smart School Management & Intervention Assistant

VidyaBridge is a full-stack Progressive Web App (PWA) built for transparent school-to-home communication and early academic intervention. It combines a public campus overview, Gmail + 2-Step Verification role login, isolated per-student storage vaults, live timetable substitutions, and an AI-powered multilingual Parent Assistant (Kannada, Hindi, and English).

---

## Features

### 1. Public Overview Dashboard
- **7-Section Top Menu Bar:** Notice Board, Class Timetable, Remark, Event Calendar, Score, Attendance, and Assignment.
- **Live Campus Snapshot:** Displays overall attendance percentage, active student count, active assignments, and daily teacher substitutions.
- **Dark Cosmic UI & Animated Mascot:** Features a deep cosmic indigo/violet theme with a floating graduation-cap robot mascot.
- **Installable PWA:** Supports desktop and mobile home-screen installation, offline indicator, and Workbox caching.

### 2. Role-Based Portals & 2-Step Authentication
- **Role Selection:** Dedicated portals for **Parent**, **Teacher**, and **Student**.
- **2-Step Gmail Verification:** Supports Sign In and Create Account with `scrypt` salted password hashing followed by a 6-digit verification code and Bearer session token.

### 3. Parent Portal & Multilingual AI Assistant
- **Child Progress Overview:** Tracks subject-wise exam scores, attendance logs, teacher remarks, and upcoming assignments.
- **Gemini AI Assistant & Translator:** Uses server-side `@google/genai` streaming (`gemini-4-hydrogen`) to explain child performance and translate school notices or remarks into **Kannada (ಕನ್ನಡ)**, **Hindi (हिन्दी)**, or **English**.
- **Faculty Directory & Direct Contact:** Displays teacher qualifications, office hours, one-tap phone links, and Portal / Phone Callback / WhatsApp messaging.

### 4. Teacher Command Center
- **Per-Student Isolated Storage Vaults:** Enrolls students and stores each student's remarks, attendance, and scores in a separate file (`data/students/<studentId>.json`).
- **Teacher Data Entry Hub:** Records exam marks, submits bulk daily attendance roll call, and publishes notices, assignments, and school events.
- **Teacher Substitution Manager:** Assigns substitute teachers for absent faculty and automatically updates the Class Timetable across portals.
- **Parent Inbox:** Displays messages and callback requests sent by parents.

### 5. Student Portal
- Focused 7-item academic menu (**Notice Board, Class Timetable, Remark, Event Calendar, Score, Attendance, Assignment**) with interactive assignment completion toggling.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, Lucide React
- **Backend:** Node.js, Express (`server.ts`)
- **AI Integration:** `@google/genai` (`gemini-4-hydrogen` via Server-Sent Events streaming)
- **PWA:** `vite-plugin-pwa`, Workbox Service Worker, Web App Manifest
- **Storage & Auth:** Local JSON store (`data/school_core.json`) + per-student vaults (`data/students/*.json`), `crypto.scryptSync` password hashing, SHA-256 session tokens

---

## Project Structure

```text
├── index.html                  # HTML entry point & PWA meta tags
├── metadata.json               # App name and capabilities metadata
├── package.json                # Dependencies and npm scripts
├── server.ts                   # Express server, auth, REST APIs, Gemini SSE streaming
├── server/
│   └── store.ts                # Core database & isolated per-student vault helpers
├── src/
│   ├── App.tsx                 # Main application shell & role-based routing
│   ├── types.ts                # Shared TypeScript interfaces
│   ├── index.css               # Tailwind CSS & custom float/twinkle animations
│   └── components/
│       ├── FloatingRobotMascot.tsx     # Animated cosmic robot mascot SVG
│       ├── RoleSelectionAndAuth.tsx    # Role picker, login/signup, 2-step OTP flow
│       ├── SchoolSections.tsx          # Core 7 school dashboard views
│       ├── ParentPortalExtras.tsx      # Teacher contact directory & AI assistant
│       ├── TeacherWorkspace.tsx        # Vault manager, data entry, substitutions, inbox
│       └── PwaControls.tsx             # Install prompt & offline banner
├── data/
│   ├── school_core.json        # Notices, timetable, events, teachers, users
│   └── students/               # Isolated per-student JSON vaults
└── public/                     # PWA icons and manifest assets
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **Gemini API Key** (required for the Parent AI Assistant & translator)

### Environment Variables
Create a `.env` file based on `.env.example`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server (Express + Vite on port 3000)
npm run dev

# 3. Type-check and build for production
npm run lint
npm run build

# 4. Run production server
npm start
```

Open `http://localhost:3000` in your browser.
