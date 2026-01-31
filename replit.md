# Life Regulation Lab – Operating Manual Companion

## Current State
**Status:** Version 30 Complete - Automation & Workflow, Collaboration & Shared Packs, Workspace & Project, Environment & Sensory Mapping, Ecosystem & Extensibility
**Last Updated:** January 31, 2026
**App Version:** v30.0.0

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation and collaborative self-coaching. The tool aids in self-coaching and awareness support, not diagnosis or clinical treatment. All data is stored in the browser using localStorage, ensuring no backend, login, or authentication is required. Key capabilities include a TRACE → RESET → CLEAR cycle logging system, an Operating Manual Builder, Experiment Tracker, Protocol Library, Routine & Rhythm Layer, Contextual Overlay System, Long-Range Insights, Emergency Support Layer, Women's ADHD Cycle Tracking, Medication Tracker, Automation Builder, Shared Packs, Project Workspace, Environment Mapper, and advanced pattern analysis. It supports a practitioner mode for coaches to manage client profiles and offers a subscription tier system for feature gating. The project also focuses on enabling users to create and manage custom templates and protocol packs.

## Version 26-30 Features - Automation, Collaboration & Ecosystem

### Automation Builder (/automations) - V26
- Create automations that trigger suggestions based on patterns
- Trigger types: context change, low/high capacity, cycle phase, time of day, wearable metrics, persona active, shutdown risk, high sensory, manual
- Action types: suggest routine, protocol, grounding, break, sensory pacing, show notification, log reminder
- All automations are optional suggestions only - never automatic actions
- Cooldown settings to prevent suggestion fatigue
- Pre-built templates: Morning Capacity Check, Low Capacity Grounding, Shutdown Prevention, Sensory Pacing
- Automation history log with user responses

### Shared Packs (/shared-packs) - V27
- Create shareable packs (protocol packs, routines, templates, insight collections)
- Collaborator management with roles (owner, editor, viewer)
- Version history with ability to revert to previous versions
- Invite system for sharing with trusted people
- Local-only by default - no external servers required
- Pending invites UI for accepting/declining

### Project Workspace (/projects) - V28
- ND-friendly project management for goals and life transitions
- Task management with priority levels (low, medium, high, urgent)
- Energy and sensory load ratings per task (1-5 scale)
- Project status tracking (planning, active, paused, completed, archived)
- Milestones for tracking progress
- Built-in templates: Moving House, Job Change, Burnout Recovery
- Progress visualization with percentage complete

### Environment Mapper (/environments) - V29
- Map physical environments with sensory profiles
- 8 sensory factors rated 1-5: noise, lighting, temperature, crowding, smells, movement, predictability, escape routes
- Overall sensory load calculation
- Environment warnings (e.g., fluorescent lighting, crowding)
- Calming features tracking
- Visit logging with energy before/after ratings
- Active environment tracking ("I'm Here" button)
- Default environments: Home, Work, Commute, Supermarket
- Environment insights based on visit patterns

### Settings & Export (/settings-export) - V30
- Visual theme system with customizable colors
- Built-in themes: Calm Default, Forest, Sunset
- Create custom themes with color picker
- Plugin architecture foundation (coming soon)
- Advanced settings: developer mode, experimental features, data retention
- Full profile export to JSON
- Profile import from backup files
- Data management: archive old data, clear all data
- Privacy-first design with local-only storage

### Navigation Updates
- New "Advanced" sidebar section
- Automations, Shared Packs, Projects, Environments, Settings & Export links

## Version 15-20 Features - Long-Range Insights & Health Support

### Seasonal Dashboard (/seasonal)
- Week/month/season/year view selector
- Energy and sensory trend summaries per time period
- Shutdown cluster detection and visualization
- Seasonal pattern recognition (holidays, weather, transitions)
- Seasonal anchors with activate/deactivate toggles
- Pattern type filtering (energy, sensory, shutdown, trigger)
- Add manual seasonal insights

### Long-Range Timeline (/long-range-timeline)
- Aggregated event timeline from all data sources
- Shutdown episodes, sensory spikes, routine runs, context switches, experiments
- Zoom controls (7/14/30/60/90 days)
- Event type filtering by category
- List and grid view modes
- Add custom timeline events

### Emergency Screen (/emergency)
- Low-stimulus dark mode UI (bg-slate-900)
- Grounding prompts with simple, calming exercises
- Breathing exercise with visual guide
- Communication cards for non-verbal moments
- Support person contact display
- Exit to aftercare suggestions when ready
- No auto-calling - user-controlled only

### Cycle Tracking (/cycle-tracking) - Women's ADHD Layer
- Optional feature with enable/disable toggle
- Track menstrual cycle phases (menstrual, follicular, ovulatory, luteal)
- 30-day calendar view with phase color coding
- Per-day tracking: energy, sensory load, emotional regulation, executive function
- Medication effectiveness correlation by phase
- Pain level and symptom logging
- Pattern analysis by cycle phase
- Phase-aware capacity suggestions

### Medication Tracker (/medications)
- Medication management with dosage and frequency
- Daily dose logging with timestamps
- Side effect tracking with severity levels
- Perceived impact ratings (focus, energy, mood)
- Missed dose logging
- Prescriber summary generator
- Export summaries to clipboard
- Non-medical: user observations only, not diagnoses

### Wearable Integration Foundations
- Data structures for wearable metrics (heart rate, HRV, sleep, activity)
- Source tracking for multiple devices
- Confidence scoring for data quality
- Ready for future device integrations

### Global Emergency Button
- Always-visible emergency button in header (AlertTriangle icon)
- One-click access to Emergency Screen from anywhere in app

### Implementation Notes
- Pattern engine for seasonal detection is foundation-ready with data structures
- Practitioner seasonal overview panel planned for future iteration
- All new features are localStorage-only, no backend required

### Navigation Updates
- New "Health & Support" sidebar section
- Emergency Support, Cycle Tracking, Medication Tracker links
- Seasonal Insights and Long-Range Timeline in Visualizations section

## Version 14 Features - Contextual Overlay System

### Context Types & Overlays
- Six built-in contexts: Home, Work, Travel, Social, Recovery, Shutdown-Risk
- Custom context creation with icons, colors, and capacity settings
- Context overlays control prioritized/hidden items (routines, protocols, packs)
- Risk levels: low, moderate, high, critical with color-coded warnings
- Sensory warnings per context (e.g., "fluorescent lighting", "loud environment")

### Context Dashboard (/context)
- Active context display with quick switching
- Context-specific capacity recommendations
- Prioritized routines and protocols for current context
- Risk factor monitoring with visual warnings
- Sensory load indicators and high-load alerts
- One-click context switching with history tracking

### Context Settings (/context/settings)
- Edit context profiles with name, description, color, and icon
- Configure prioritized vs. hidden routines per context
- Configure prioritized vs. hidden protocol packs per context
- Toggle overlay features (suggestions, sensory warnings, risk factors)
- Set default capacity level and risk level per context
- Delete custom contexts (built-in contexts protected)

### Context Integration
- ContextSelector component with compact and full modes
- ContextBadge shows active context throughout app
- RhythmDashboard shows context-specific routine suggestions
- Practitioner Mode Session View includes Context Overview panel
- Context history tracking (last 20 context switches)
- Context-aware filtering in all suggestion systems

### Practitioner Mode Integration
- Context Overview panel in Session View sidebar
- Quick context switching badges for practitioners
- Risk level monitoring per client context
- Direct links to Rhythm Dashboard from context panel

## Version 13 Features - Routine & Rhythm Layer

### Rhythm Dashboard (/rhythm)
- Current phase indicator (morning, mid-day, evening)
- Capacity check-in button for quick assessment
- Suggested routines based on time and capacity
- Active routines by phase overview
- Sensory context display from body factors
- High sensory load warning with quick reset

### Capacity Estimator
- Four-dimensional capacity check: energy, sensory load, cognitive bandwidth, emotional capacity
- Quick compact mode for dashboard widgets
- Historical tracking of capacity estimates
- 7-day average calculation
- Overall capacity score (1-5 scale)

### Routine Builder (/routines)
- Create custom routines with multiple steps
- Phase assignment (morning, mid-day, evening, shutdown-safe, sensory-safe)
- Step-by-step configuration:
  - Title and description
  - Duration (minutes)
  - Pacing (slow, gentle, moderate, flexible)
  - Sensory notes
  - Optional timer
  - Link to protocols or experiments
- Capacity level setting (low, medium, high)
- Sensory context (low-stim, moderate, flexible)
- Link to Operating Manual sections
- Practitioner routine flag

### Default Routines
- Gentle Morning Start (5 steps, 22min)
- Midday Reset (5 steps, 17min)
- Evening Wind-Down (5 steps, 30min)
- Shutdown Safety Routine (5 steps, 29min)
- Sensory Overload Recovery (5 steps, 28min)
- Client Intake Rhythm (practitioner, 6 steps, 48min)

### Practitioner Mode Integration
- Practitioner Routines panel in Session View sidebar
- Quick enable/disable for session routines
- Direct link to Rhythm Dashboard for running routines

### Navigation Updates
- Rhythm Dashboard in Main navigation
- Routine Builder in Builder Tools section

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