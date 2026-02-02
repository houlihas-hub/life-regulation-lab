# Life Regulation Lab – Operating Manual Companion

## Overview
The Life Regulation Lab is a private, local-only companion tool for neurodivergent individuals, designed to assist with self-regulation and collaborative self-coaching. It focuses on self-coaching and awareness support without providing clinical treatment. All data is stored locally in the browser using encrypted IndexedDB, ensuring privacy with no backend, login, or external authentication. The project aims to empower users with tools for self-management, pattern recognition, and adaptive strategies. Key capabilities include a TRACE → RESET → CLEAR cycle logging system, an Operating Manual Builder, Experiment Tracker, Protocol Library, Routine & Rhythm Layer, Contextual Overlay System, Long-Range Insights, Emergency Support Layer, Women's ADHD Cycle Tracking, Medication Tracker, Automation Builder, Shared Packs, Project Workspace, and Environment Mapper. It also features a practitioner mode and a subscription tier system.

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to the folder `Z`.
- Do not make changes to the file `Y`.

## System Architecture

### Core Functionality & Design
The application is built around a **TRACE → RESET → CLEAR** cycle logging system. It features an ND-friendly UI/UX with calm, low-clutter interfaces, three theme options (Calm Light, Dark Mode, High Contrast), large spacing, subtle animations, and full PWA support. Performance is optimized using in-memory caching, debounced writes, and memoization. Robust error handling is implemented with `ErrorBoundary` components. Data is persistently stored locally using encrypted IndexedDB. The system adheres to trauma-informed patterns, avoiding sudden screen changes and providing consistent interactions. A unified motion system ensures consistent animation timings and respects `prefers-reduced-motion` for accessibility.

### Key Features
- **PIN-Based Encryption**: All user data is encrypted using AES-GCM with a PBKDF2-derived key (100K iterations), stored in IndexedDB. A PIN is required for access, and the encryption key is held in memory for the session.
- **Optional Biometric Authentication**: Users can optionally enable Face ID, Touch ID, or Windows Hello for quick unlock via WebAuthn. The PIN remains the primary security mechanism, and biometric data is never stored - only a WebAuthn credential ID. Falls back to PIN if biometrics fail. Key files: `webauthn.ts`, `BiometricSettings.tsx`.
- **IndexedDB Wipe Recovery**: Detects when IndexedDB has been cleared unexpectedly (via localStorage marker) and shows a recovery screen with options to restore from backup or start fresh. Key files: `pin-manager.ts`, `PinGate.tsx`.
- **Practitioner Mode**: A toggleable mode for coaches to manage client profiles with isolated, profile-scoped local storage.
- **Pattern Analysis & Adaptive Suggestions**: In-browser system analyzes triggers and body factors to provide adaptive suggestions and an OM Auto-Update Helper.
- **Data Visualization & Insights**: Tools like Shutdown Timeline, Shutdown Calendar, Capacity Map, and an Insight Generator.
- **Subscription & Feature Gating**: A subscription tier system (Free, Core, Premium, Practitioner) uses a `PaywallGate` component to manage feature access.
- **Template & Protocol Management**: Users can create reusable layouts with a Template Builder and manage regulation protocols via a Protocol Pack Manager.
- **Contextual Overlay System**: Manages custom contexts to prioritize or hide routines and protocols based on the user's environment, including risk assessment and sensory warnings.
- **Routine & Rhythm Layer**: Includes a Rhythm Dashboard for capacity check-ins and a Routine Builder for creating custom, multi-step routines.
- **Long-Range Insights & Health Support**: Features a Seasonal Dashboard, Long-Range Timeline, Women's ADHD Cycle Tracking, and Medication Tracking.
- **Emergency Support**: An Emergency Screen offers a low-stimulus UI, grounding prompts, breathing exercises, and communication cards.
- **Automation Builder**: Allows users to create automations that trigger suggestions based on patterns, contexts, or capacity levels.
- **Shared Packs**: Enables sharing of protocol packs, routines, and templates with collaborator management and version history.
- **Project Workspace**: Provides ND-friendly project management with task tracking, energy/sensory load ratings, and status tracking.
- **Environment Mapper**: Maps physical environments with sensory profiles to calculate overall sensory load and track visits.

### App Store Readiness
The application is prepared for distribution on Apple App Store and Google Play Store, maintaining its privacy-first and offline-only design. This includes centralized app configuration, a data migration system with schema versioning and backup/restore, a store subscription bridge for in-app purchases, a clear privacy notice, and enhanced error handling with recovery options.

### Tone & Language
All application text is aligned with warm, supportive, ND-friendly language, replacing clinical terms with more human-centered microcopy and promoting a gentle, encouraging tone.

## Technical Stack (cleaned 2026-02-02)
- **React 18.3.1**: Frontend JavaScript library.
- **TypeScript 5.6.3**: Typed superset of JavaScript.
- **Vite 7.3.0**: Frontend bundler and dev server.
- **Express 5.0.1**: Static file server only (no API routes).
- **Wouter**: Small routing library.
- **TailwindCSS 3.4.17**: Utility-first CSS framework for styling.
- **Recharts**: Charting library for data visualization.
- **Framer Motion**: Animation library.
- **date-fns**: JavaScript date utility library.
- **idb**: IndexedDB wrapper for encrypted local storage.
- **Zod**: Schema validation (used for frontend type safety).

### Backend Reality
Express serves static files only. There are **no API routes** and **no database**. All data is stored locally in the browser using encrypted IndexedDB. The drizzle-orm, drizzle-zod, drizzle-kit, and PostgreSQL dependencies were removed as unused legacy artifacts (2026-02-02).