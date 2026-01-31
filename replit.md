# Life Regulation Lab – Operating Manual Companion

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation and collaborative self-coaching. The tool aids in self-coaching and awareness support, not diagnosis or clinical treatment. All data is stored in the browser using localStorage, ensuring no backend, login, or authentication is required. Key capabilities include a TRACE → RESET → CLEAR cycle logging system, an Operating Manual Builder, Experiment Tracker, Protocol Library, and advanced pattern analysis. It supports a practitioner mode for coaches to manage client profiles and offers a subscription tier system for feature gating. The project also focuses on enabling users to create and manage custom templates and protocol packs.

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to the folder `Z`.
- Do not make changes to the file `Y`.

## System Architecture

### Core Functionality
The application is built around a **TRACE → RESET → CLEAR** cycle logging system that forms the foundation for various analytical and self-management tools, including an **Operating Manual Builder**, **Experiment Tracker**, and **Protocol Library**. A customizable dashboard allows users to personalize their home screen with extensible widgets.

### Practitioner Mode
A toggleable mode provides coaches and therapists with tools for client profile management, dedicated session views, and exportable session summaries. Each client profile maintains isolated data (Operating Manual, cycle logs, experiments, protocols, body factors) stored with profile-scoped localStorage keys.

### Pattern Analysis & Adaptive Suggestions
An in-browser pattern memory system analyzes recurring triggers, action effectiveness, and body factor correlations. This drives an adaptive suggestions engine and an **OM Auto-Update Helper** for contextual advice and insights. The Advanced Pattern Lab offers multi-factor correlation detection and visual pattern timelines.

### Data Visualization & Insights
The application offers rich visualization tools such as a **Shutdown Timeline**, **Shutdown Calendar**, and **Capacity Map**, complemented by **Weekly Reviews**, **Monthly Reflections**, and an **Insight Generator**.

### Subscription & Feature Gating
A subscription tier system (Free, Core, Premium, Practitioner) gates access to various features. A `PaywallGate` component provides a gentle, ND-friendly interface for feature upgrades.

### Template & Protocol Management
Users can create reusable layouts via a **Template Builder** and manage bundled sets of regulation protocols through a **Protocol Pack Manager**. A **Gallery View** provides a unified interface for browsing and searching templates and protocol packs. The system supports cloning built-in items for customization and future marketplace integration.

### Technical Implementation
- **PWA Support**: Offline capabilities and installation on mobile devices.
- **Mobile-First Design**: Responsive layouts and touch-friendly interfaces.
- **UI/UX**: ND-friendly design with calm, low-clutter interfaces, three theme options (Calm Light, Dark Mode, High Contrast), large spacing, subtle animations, and accessibility features (reduced motion, improved focus states).
- **Performance**: In-memory caching for localStorage reads, debounced writes, and optimized memo dependencies. Includes storage availability detection, quota handling, and safe JSON parsing.
- **Error Handling**: Robust error management with `ErrorBoundary` and `PageErrorBoundary`, including storage migration system and data integrity validation.
- **Data Persistence**: All data is stored locally using the browser's `localStorage` API.

## External Dependencies
- **React**: Frontend JavaScript library.
- **TypeScript**: Typed superset of JavaScript.
- **Wouter**: Small routing library.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Recharts**: Charting library for data visualization.
- **Framer Motion**: Animation library.
- **date-fns**: JavaScript date utility library.
- **localStorage**: Browser API for all client-side data persistence.