# 📊 CalMatch Project Status

## Project Overview
**CalMatch** is a schedule adjustment tool that allows users to easily find common free time. It supports Google Login, calendar integration, and a simple "copy link & share" workflow.

**Current Version**: `v1.0.0` (MVP)
**Production URL**: https://cal-match.vercel.app
**Repository**: GitHub

---

## 🏗️ System Architecture

| Component | Technology | Details |
|---|---|---|
| **Frontend** | Next.js 16 (App Router) | React Server Components, Tailwind CSS, TypeScript |
| **Backend** | Next.js API Routes | Serverless Functions |
| **Database** | PostgreSQL (Supabase) | Managed via Prisma ORM. Separated into **Prod** and **Dev** environments. |
| **Auth** | NextAuth.js (v5) | Google OAuth 2.0 |
| **Infrastructure** | Vercel | Automatic deployments (Prod: `main` branch, Dev: `chore/*` etc) |

---

## ✅ Implemented Features

### 1. Authentication & Accounts
*   **Google Login**: One-click sign-up/sign-in.
*   **Account Protection**: Redirects unauthorized access to `/account`.
*   **Environment Separation**: Dev and Prod environments are fully separated (DB & Redirect URIs).

### 2. Event Management
*   **Creation**: Users can create events with a title, duration, and deadline. Guests can create events without login.
*   **Scheduling**:
    *   Drag-and-drop availability selection on a weekly calendar.
    *   "Best Match" calculation to find overlapping free slots.
*   **Sharing**: Unique URL for each event.

### 3. Data Integrity
*   **Persistence**: All data saved to Supabase (PostgreSQL).
*   **Guest Support**: Automatic ID handling for non-logged-in users.

---

## ⚠️ Known Issues (To be fixed in Phase 1)

1.  **Low Feedback**: Actions like "Copy Link" or "Submit" lack visual confirmation (e.g., toast notifications). *Partially fixed in Dev.*
2.  **Loading State**: Initial calendar load feels slow/jerky without skeleton screens.
3.  **Guest Obscurity**: Guests visiting a link might not immediately know they need to input their name.
