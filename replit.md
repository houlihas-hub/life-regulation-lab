# Life Regulation Lab – Operating Manual Companion

## Overview
This is a private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation and collaborative self-coaching. It aids in self-coaching and awareness support without diagnosing or providing clinical treatment. All data is stored locally in the browser, requiring no backend, login, or authentication. The project aims to empower users with tools for self-management, pattern recognition, and adaptive strategies, with a vision to support a community of users and practitioners.

Key capabilities include a TRACE → RESET → CLEAR cycle logging system, an Operating Manual Builder, Experiment Tracker, Protocol Library, Routine & Rhythm Layer, Contextual Overlay System, Long-Range Insights, Emergency Support Layer, Women's ADHD Cycle Tracking, Medication Tracker, Automation Builder, Shared Packs, Project Workspace, and Environment Mapper. It also features a practitioner mode for coaches to manage client profiles and a subscription tier system for feature gating.

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to the folder `Z`.
- Do not make changes to the file `Y`.

## System Architecture

### Core Functionality
The application revolves around a **TRACE → RESET → CLEAR** cycle logging system, forming the basis for self-management tools like the Operating Manual Builder, Experiment Tracker, and Protocol Library. A customizable dashboard allows for personalized user interfaces.

### Practitioner Mode
A toggleable mode provides coaches with client profile management, dedicated session views, and exportable summaries. Client data is isolated and stored using profile-scoped localStorage keys.

### Pattern Analysis & Adaptive Suggestions
An in-browser pattern memory system analyzes triggers, action effectiveness, and body factor correlations to drive an adaptive suggestions engine and an OM Auto-Update Helper. This includes multi-factor correlation detection and visual pattern timelines.

### Data Visualization & Insights
The application offers various visualization tools such as a Shutdown Timeline, Shutdown Calendar, and Capacity Map, alongside Weekly Reviews, Monthly Reflections, and an Insight Generator.

### Subscription & Feature Gating
A subscription tier system (Free, Core, Premium, Practitioner) gates access to features, presented via a gentle, ND-friendly `PaywallGate` component.

### Template & Protocol Management
Users can create reusable layouts with a Template Builder and manage regulation protocols through a Protocol Pack Manager. A Gallery View allows browsing and searching, supporting customization and future marketplace integration.

### UI/UX and Technical Implementation
The design prioritizes an ND-friendly experience with calm, low-clutter interfaces, three theme options (Calm Light, Dark Mode, High Contrast), large spacing, and subtle animations. It features full PWA support for offline capabilities and mobile installation. Performance is optimized with in-memory caching, debounced writes, and memoization. Robust error handling is implemented with `ErrorBoundary` components, and all data is persistently stored locally using the browser's `localStorage` API. The system adheres to trauma-informed patterns by avoiding sudden screen changes and providing consistent, predictable interactions. A unified motion system employs a single easing curve and consistent timing tokens for all animations, which also respect `prefers-reduced-motion` for accessibility.

### Tone & Language Alignment (Feb 2026)
A comprehensive pass was completed to align all app text with warm, supportive, ND-friendly language:
- **Navigation labels**: "Protocols" → "Guides", "Shutdown Calendar" → "Rest Calendar", "Operating Manual" → "Understanding Myself", "Emergency Card" → "Support Card"
- **Page headings**: Warmer titles like "My Guides", "My Meds", "How Are You Today?"
- **Form labels**: "Symptoms" → "What I'm Noticing", "Protocol" → "Guide", "Content/Instructions" → "What helps"
- **Descriptions**: Replaced clinical language with supportive, human-centered microcopy
- **Terminology shifts**: "practitioner mode" framing → "shared view tools", "cycles" → "loops" in some contexts
- **Design philosophy**: Remove pressure, use "what works for you" framing, gentle encouragement without obligation

### App Store Readiness (Added Feb 2026)
The app is prepared for Apple App Store and Google Play Store distribution while maintaining all existing functionality, privacy-first design, and offline-only operation:
- **App Configuration** (`client/src/lib/app-config.ts`): Centralized version metadata, build info, privacy compliance flags, release notes, and subscription product definitions.
- **Data Migration System** (`client/src/lib/data-migration.ts`): Schema versioning with automatic upgrades on startup, data export/import for backup/restore, and migration logging.
- **Store Subscription Bridge** (`client/src/lib/store-subscription.ts`): Interface for receiving subscription status from app stores via `window.LifeLabSubscription`, local caching for offline access, and grace period handling.
- **Privacy Notice** (`/privacy-notice`): In-app privacy disclosure confirming local-only storage, no tracking, no accounts.
- **About This App** (`/about`): Version display, feature list, release notes, and links.
- **Enhanced Error Handling**: Error count tracking, recovery options after repeated failures, and `FeatureFallback` component for crash-safe startup.

### Key Feature Specifications
- **Contextual Overlay System**: Manages six built-in and custom contexts (e.g., Home, Work, Travel) that control prioritized/hidden items (routines, protocols). Includes risk assessment and sensory warnings per context.
- **Routine & Rhythm Layer**: Provides a Rhythm Dashboard with capacity check-ins and suggested routines based on time and capacity. A Routine Builder allows creation of custom, multi-step routines with phase assignments, durations, pacing, and sensory notes.
- **Long-Range Insights & Health Support**: Includes a Seasonal Dashboard for trend summaries and shutdown cluster detection. A Long-Range Timeline aggregates events from all data sources. Dedicated modules for Women's ADHD Cycle Tracking and Medication Tracking provide specialized health support.
- **Emergency Support**: Features an Emergency Screen with low-stimulus UI, grounding prompts, breathing exercises, and communication cards, accessible via a global emergency button.
- **Automation Builder**: Allows users to create automations that trigger suggestions based on patterns (e.g., context change, capacity levels, cycle phase), with various action types and cooldown settings.
- **Shared Packs**: Enables creation and sharing of protocol packs, routines, and templates with collaborator management and version history.
- **Project Workspace**: Provides ND-friendly project management with task tracking, energy/sensory load ratings, and status tracking.
- **Environment Mapper**: Allows mapping physical environments with sensory profiles, calculating overall sensory load, and tracking visits.

### v41-v45 Enhancement Pass (Feb 2026)
A comprehensive enhancement pass covering performance, accessibility, personalisation, local intelligence, and stability:

**v41: Performance & Smoothness**
- GPU-accelerated animations with `will-change` optimizations
- Paint containment utilities (`contain-layout`, `contain-paint`, `contain-strict`)
- Optimized skeleton loading animations
- Smooth scrolling containers with overscroll behavior

**v42: Accessibility & Inclusivity**
- Enhanced focus indicators with visible outlines and glow
- Skip link for keyboard navigation
- Larger touch targets (48px minimum)
- Screen reader utilities
- Manual reduced motion toggle (user preference override)
- Large text mode option

**v43: Personalisation Layer** (`useAppPreferences` hook)
- Pace preferences: slow / medium / fast animation timing
- Visual density: spacious / standard / compact spacing
- Tone preference: minimal / supportive / very supportive message levels
- Focus mode: reduces visual noise
- Simplified UI mode: hides advanced features
- Additional themes: Soft (warm beige) and Warm (sunset tones)

**v44: Local-Only Intelligence** (`useLocalIntelligence` hook)
- Usage pattern tracking (check-in times, favorite guides, consecutive days)
- Pattern-based hints ("you often check in during evenings")
- Energy-aware suggestions for low-capacity days
- Local-only insights with dismissable hints

**v45: Future-Proofing & Stability**
- Error fallback UI styles
- Loading fallback displays
- Startup check indicator
- Data migration notice styling
- Offline indicator display

## External Dependencies
- **React**: Frontend JavaScript library.
- **TypeScript**: Typed superset of JavaScript.
- **Wouter**: Small routing library.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Recharts**: Charting library for data visualization.
- **Framer Motion**: Animation library.
- **date-fns**: JavaScript date utility library.
- **localStorage**: Browser API for all client-side data persistence.