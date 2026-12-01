# Elevate

**Student Productivity & Lifestyle Management Android Application**

[![Expo SDK](https://img.shields.io/badge/Expo-~58.1.0-000020?logo=expo)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB?logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-~6.0.3-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase)](https://supabase.com/)

Elevate is a mobile-first Android application built with Expo, React Native, TypeScript, and Supabase to help students manage their academic schedules, attendance, deadlines, daily habits, and personal growth in one unified workspace.

---

## Table of Contents

- [1. Problem Statement](#1-problem-statement)
- [2. Vision and Objectives](#2-vision-and-objectives)
- [3. Features](#3-features)
- [4. Screenshots](#4-screenshots)
- [5. Technology Stack](#5-technology-stack)
- [6. Architecture and Project Structure](#6-architecture-and-project-structure)
- [7. Supabase Backend Setup](#7-supabase-backend-setup)
- [8. Environment Variables](#8-environment-variables)
- [9. Installation and Local Development](#9-installation-and-local-development)
- [10. Android APK Installation](#10-android-apk-installation)
- [11. Security Notes](#11-security-notes)
- [12. Future Improvements](#12-future-improvements)
- [13. Developer and Contact](#13-developer-and-contact)

---

## 1. Problem Statement

Students frequently juggle multiple disconnected tools—spreadsheets for attendance percentages, static PDFs for timetables, separate reminder apps for assignments, and LMS portals for deadlines. Missing a single attendance threshold or assignment deadline can directly impact academic standing.

---

## 2. Vision and Objectives

Elevate unifies academic tracking and daily lifestyle habits into a clean, minimal, offline-resilient mobile experience:
- **Clarity:** Real-time subject-wise and overall attendance percentages against a configurable target.
- **Flexibility:** Configurable 1–12 period timetables with optional Saturday classes and Saturday working-day confirmation.
- **Automation:** Optional Moodle iCal synchronization to surface genuine submission deadlines.
- **Consistency:** Daily habit, fitness, and reminder workflows backed by cloud persistence.

---

## 3. Features

- **Dashboard:** Time-based greeting, daily inspirational quote (cached per calendar day with offline fallback), and quick academic overview.
- **Timetable Management:** Configurable 1–12 periods, break timings, Monday–Saturday weekly timetable, **Copy from Weekday** to Saturday, and unified class editing/deletion.
- **Attendance Tracking:** Mark **Present**, **Absent**, or **Cancelled (No Class)**; interactive calendar date picker for historical editing; Saturday working-day confirmation popup (Yes + source weekday selection, or No/Holiday without counting absences).
- **Tasks and Deadlines:** Create, filter, and track academic deadlines with priority and completion status.
- **Habits and Fitness Tracking:** Daily habit check-ins, streak/progress tracking, and workout logging.
- **Calendar:** Important events and date-based schedule navigation.
- **Notifications:** Local reminders for deadlines, unmarked attendance, daily habits, and a weekly Friday 5:00 PM reminder for Saturday working-day confirmation (guarded safely for Expo Go compatibility; full scheduling in development/production builds).
- **Profile and Settings:** Student profile (full name, college, department, academic year), Light/Dark/System theme switching, attendance target configuration, JSON backup/restore, Terms & Conditions, and Privacy Policy.
- **Supabase Authentication & Cloud Sync:** Email/password registration with 8-digit email OTP verification, resend OTP with 60-second cooldown, password recovery via 8-digit OTP, session persistence, and Row Level Security (RLS).
- **Moodle Integration:** Encrypted server-side Moodle iCal URL storage and Edge Function synchronization that filters for genuine assignment/quiz submission deadlines.

---

## 4. Screenshots

| Dashboard | Attendance |
| :---: | :---: |
| ![Dashboard](assets/screenshots/s1.jpeg) | ![Attendance](assets/screenshots/s2.jpeg) |

| Timetable | Deadlines |
| :---: | :---: |
| ![Timetable](assets/screenshots/s3.jpeg) | ![Deadlines](assets/screenshots/s4.jpeg) |

| Progress | Profile |
| :---: | :---: |
| ![Progress](assets/screenshots/s5.jpeg) | ![Profile](assets/screenshots/s6.jpeg) |

---

## 5. Technology Stack

Verified from `package.json`:

| Category | Library / Tool | Version |
| :--- | :--- | :--- |
| Framework | `expo` | `~58.1.0` |
| UI Runtime | `react` / `react-native` | `19.3.0` / `0.88.1` |
| Navigation | `expo-router` | `~58.0.33` |
| Language | `typescript` | `~6.0.3` |
| Backend & Auth | `@supabase/supabase-js` | `^2.120.0` |
| Local Storage | `@react-native-async-storage/async-storage` | `2.2.0` |
| Notifications | `expo-notifications` | `~58.1.10` |
| Icons & Media | `@expo/vector-icons`, `expo-image`, `expo-blur` | `^15.0.2`, `~58.0.19`, `~58.0.6` |
| Utilities | `expo-constants`, `expo-linking`, `expo-status-bar`, `expo-web-browser`, `react-native-safe-area-context` | SDK 58 compatible |

---

## 6. Architecture and Project Structure

```text
DoOrDie/
├── app.json                  # Expo app configuration (scheme: elevate, package: com.elevate.app)
├── eas.json                  # EAS Build profiles (development, preview, production)
├── package.json              # Dependencies and scripts
├── assets/                   # App icons, splash logo, and intro GIF
├── src/
│   ├── app/                  # Expo Router screens ((auth), (tabs), calendar, notifications, terms, privacy)
│   ├── components/           # Reusable UI, attendance, timetable, dashboard, deadlines, profile components
│   ├── context/              # React Context providers (Auth, Attendance, Deadlines, Progress, Profile, Calendar, Notifications, Theme, Demo)
│   ├── services/             # Supabase & local service layers (auth, attendance, timetable, subject, notification, quote)
│   ├── types/                # TypeScript domain models
│   ├── utils/                # Attendance calculations, date helpers, backup utilities
│   ├── theme/                # Light/Dark color tokens, spacing, typography
│   └── lib/                  # Supabase client initialization
└── supabase/
    ├── migrations/           # SQL migrations (001 through 006) with RLS policies
    └── functions/            # Deno Edge Functions (save-moodle-connection, sync-moodle, delete-moodle-connection)
```

---

## 7. Supabase Backend Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Run the SQL migrations in `supabase/migrations/` (`001` through `006`) in order inside the **Supabase SQL Editor**.
3. In **Authentication → Email Templates**, configure **Confirm signup** and **Reset password** to include `{{ .Token }}` for 8-digit email OTP verification.
4. *(Optional, for Moodle sync)* Deploy the Edge Functions in `supabase/functions/` (`save-moodle-connection`, `sync-moodle`, `delete-moodle-connection`) and set the `MOODLE_ENCRYPTION_KEY` secret in Supabase.

---

## 8. Environment Variables

Create a `.env` file in the project root with the following variable names (never commit `.env` or real values):

- `EXPO_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase public anon/publishable key

---

## 9. Installation and Local Development

Commands for **Windows PowerShell**:

```powershell
# 1. Clone the repository
git clone https://github.com/sanjaynatarajan03-dev/Elevate.git
cd Elevate

# 2. Install dependencies
npm install

# 3. Type-check the project
npx.cmd tsc --noEmit

# 4. Start the Expo development server
npx.cmd expo start -c
```

For full native notification testing on Android, build a development client:

```powershell
npx.cmd eas-cli@latest build --profile development --platform android
```

---

## 10. Android APK Installation

Standalone Android APK builds will be distributed through **GitHub Releases** on this repository once uploaded:
1. Open the **Releases** page on GitHub.
2. Download the latest `.apk` asset onto your Android device.
3. Allow installation from your browser/file manager if prompted, then install and open **Elevate**.

---

## 11. Security Notes

- **Never commit `.env` files, keystores (`*.keystore`, `*.jks`), or `credentials.json`.**
- **Never use or expose the Supabase `service_role` key in the mobile app.** The client uses only the public `EXPO_PUBLIC_SUPABASE_ANON_KEY`, with data access enforced by PostgreSQL Row Level Security (`auth.uid() = user_id`).
- Moodle calendar URLs are encrypted server-side inside Supabase Edge Functions.

---

## 12. Future Improvements

- Self-service in-app account deletion flow.
- Live hosted Privacy Policy and Terms of Service web pages.
- Automated end-to-end device test suite.

---

## 13. Developer and Contact

**Sanjay Natarajan**
- GitHub: [sanjaynatarajan03-dev/Elevate](https://github.com/sanjaynatarajan03-dev/Elevate)
- Email: `sanjaynatarajan03@gmail.com`
