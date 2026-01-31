# Life Regulation Lab – Operating Manual Companion

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation and collaborative self-coaching. All data is stored in the browser using localStorage - no backend, no login, no authentication required.

**Important:** This tool is designed for self-coaching and awareness support. It is not intended for diagnosis or clinical treatment. All data remains local and private.

## Current State
**Status:** Version 11 Complete - Advanced Pattern Lab and Insight Management
**Last Updated:** January 31, 2026
**App Version:** v11.0.0

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to the folder `Z`.
- Do not make changes to the file `Y`.

## Version 7 Features

### Practitioner Mode
- Toggle in Settings to reveal extra tools for coaches, therapists, and support workers
- When enabled, "Practitioner Tools" section appears in the sidebar
- Enable/disable access to practitioner-specific views
- Stored in localStorage for persistence

### Client Profiles System
- Create and manage multiple profiles, each with their own isolated data
- Each profile has its own:
  - Operating Manual (profile-scoped localStorage key)
  - Cycle logs (TRACE/RESET/CLEAR)
  - Experiments
  - Protocols
  - Body factor entries
- Color-coded profile cards with creation/access dates
- Delete profiles with confirmation (removes all associated data)
- Note: User's own data remains in global keys; profiles are for client management

### Session View (/session/:profileId)
- Dedicated view for working with one profile at a time
- Key patterns summary: common triggers, internal states, what has helped
- Recent entries (last 2 weeks of cycle activity)
- Session notes system for practitioner observations
- Add, edit, delete session notes with timestamps
- Sidebar: Operating Manual preview, experiments status, protocol counts

### Export Summaries
- Export session summary as Markdown text file from Session View
- Includes: overview stats, key patterns, recent entries, session notes
- Filename includes profile name and date
- Contains disclaimer about tool purpose

### Self-Coaching Language
- Clear messaging throughout UI that this is a self-coaching/collaboration tool
- Disclaimer in Settings (Practitioner Mode card), Profiles page, Session View, and Dashboard
- Not for diagnosis or clinical treatment

## Version 8 Features

### Subscription Tier System
- Four tiers: Free, Core ($5/mo), Premium ($12/mo), Practitioner ($25/mo)
- Tier information stored in localStorage with persistence
- Gentle, ND-friendly design with no pressure messaging
- Trial system scaffolding (14-day trials)
- Payment processing placeholder (coming soon)

### Feature Gating by Tier
- **Free:** Operating Manual (3 sections), Cycle logging, Basic protocols (5), Body factors, Timeline, History
- **Core:** Everything in Free + Unlimited OM sections, Experiments, Pattern Analysis, Weekly Review, Shutdown Calendar, Unlimited protocols
- **Premium:** Everything in Core + Monthly Reflection, Insight Generator, OM Auto-Update, Capacity Map, Custom Dashboard, Data Export
- **Practitioner:** Everything in Premium + Practitioner Mode, Unlimited Client Profiles, Session Views, Export Summaries

### PaywallGate Component
- Reusable component for gating premium features
- Calm, informative lock screen explaining feature benefits
- Gentle upgrade prompts with "View Plans" button
- Subtle upgrade banners for in-page prompts
- TierBadge component for displaying current tier

### Subscription Settings Page (/subscription)
- View current plan with tier badge
- Browse all available plans with feature lists
- Upgrade/downgrade between tiers
- Start 14-day free trials
- Cancel subscription (reverts to Free)
- Privacy messaging (all data stays local)

### Navigation Updates
- Subscription link in sidebar footer (Crown icon)
- Subscription card in Settings page
- Tier badge displays current plan

## Version 9 Features

### Template Builder (/templates)
- Create reusable layouts for protocols, experiments, reflections, or dashboards
- Four template types with distinct icons and descriptions
- Define custom template fields with key-value structure
- Tag-based organization for easy filtering
- Clone built-in templates to create personalized versions
- Edit and delete custom templates (built-in templates are protected)
- All templates stored locally in localStorage

### Protocol Pack Manager (/packs)
- Browse bundled sets of regulation protocols
- Enable/disable packs to include their protocols in the Protocol Library
- Clone any pack to create an editable customized version
- Add, edit, and remove protocols within editable packs
- Three built-in packs: Starter Pack, Sensory Toolkit, Workplace Survival
- Pack metadata includes author, version, and tags
- Future licensing architecture prepared (license field, price placeholder)

### Gallery View (/gallery)
- Unified view of all templates and protocol packs
- Search across templates and packs by name, description, or tags
- Summary statistics: total items, templates count, packs count, active packs
- Quick navigation to Template Builder and Pack Manager
- Highlights user-created content vs built-in items

### Architecture for Future Pack Marketplace
- ProtocolPack interface includes license, price, and sourcePackId fields
- isBuiltIn and isEditable flags distinguish pack types
- Cloning creates independent copies with source reference
- All data remains local-only (no payment processing yet)

### Navigation Updates
- New "Builder Tools" section in sidebar
- Gallery, Template Builder, and Protocol Packs navigation items
- Consistent ND-friendly design across all new pages

## Version 10 Features

### Performance Optimization
- Enhanced localStorage hook with memory caching, debounced writes, and retry logic
- Safe JSON parsing with fallbacks to prevent data corruption
- Storage availability detection and quota exceeded handling
- Storage utilities for data export, import, and integrity validation

### App-Store Readiness
- Enhanced PWA manifest with shortcuts, categories, and launch handlers
- Improved service worker with multiple caching strategies (cache-first, network-first, stale-while-revalidate)
- Custom offline page with friendly messaging
- SEO meta tags and Open Graph support
- Theme-aware favicon and splash screen support

### UI/UX Polish
- Typography scale classes (text-display, text-heading, text-body, text-caption)
- Consistent spacing utilities (space-section, space-card, space-compact)
- Status color cues (success, warning, error, info) with matching backgrounds
- Calm micro-interactions (fade-in, slide-up, scale-in animations)
- Improved focus indicators for accessibility
- Print styles for exporting content

### Stability & Error Handling
- Storage migration system for future-proof data structure
- Data integrity validation on app startup
- Graceful degradation when localStorage is unavailable
- Retry logic for failed storage writes
- Comprehensive error boundaries with friendly messaging

### Future Extensibility
- App initialization system with feature flags
- Plugin registry with extension points (beforeCycleSave, afterCycleSave, etc.)
- Storage versioning for seamless migrations
- Architecture prepared for: pack marketplace, cloud sync, AI assistant

### Mobile Responsiveness
- Touch-friendly tap targets (44px minimum)
- Safe area padding for notched devices
- Dynamic viewport height support
- Reduced motion support for accessibility
- Improved slider and touch interactions

## Version 11 Features

### Advanced Pattern Lab (/pattern-lab)
- Multi-factor correlation detection across sensory load, shutdowns, sleep, energy, overwhelm, routines, experiments, and protocols
- ND-friendly strength indicators: Strong (green), Moderate (blue), Weak (amber), Emerging (purple)
- Visual pattern timelines showing 30-day trends with charts
- Pattern clusters detecting spikes, dips, extended patterns, and sequences
- Sensory-specific pattern analysis with contextual recommendations
- Protocol effectiveness tracking with trigger/state associations
- Experiment impact measurement before/during comparison

### Enhanced Insight Inbox (/insights)
- Tabbed interface: Pending, Pinned, Accepted, Rejected
- Pin insights for later review
- Reject insights to dismiss them (with restore option)
- Accept insights directly to Operating Manual sections
- Visual status indicators and counts
- Source tracking (Cycle Log, Experiment, Weekly Review)

### Pattern Overview Panel (Practitioner Mode)
- Compact pattern summary in Session View sidebar
- Top trigger, common state, and best action at a glance
- Data quality indicator (Strong/Emerging)
- Cycle count and analysis status

### Sensory Pattern Integration
- Triggers analyzed in context of sensory load
- Recommendations based on sensory environment
- High/low sensory context tracking
- Recovery time correlations

## System Architecture

### Core Functionality
The application revolves around a **TRACE → RESET → CLEAR** cycle logging system for tracking dysregulation events. This core feature feeds into various analytical and self-management tools, including an **Operating Manual Builder**, **Experiment Tracker**, and **Protocol Library**.

### Practitioner Mode Architecture
A toggleable mode for coaches/therapists, enabling client profile management, dedicated session views, and exportable session summaries. Each client profile maintains its own isolated data (Operating Manual, cycle logs, experiments, protocols, body factors) stored with profile-scoped localStorage keys (`life-lab-profile-{id}-*`).

### Customizable Dashboard
Users can personalize their home screen with a grid-based widget system. Widgets provide quick access to features like **State Forecast**, **Body Factors**, **Capacity Meter**, and **Quick Actions**. This system is extensible, allowing for the addition of new widgets without altering core code.

### Pattern Analysis & Adaptive Suggestions
An in-browser pattern memory system analyzes recurring triggers, action effectiveness, and body factor correlations. This data powers an adaptive suggestions engine for contextual advice and an **OM Auto-Update Helper** that suggests insights to add to the Operating Manual.

### Data Visualization & Insights
The application includes rich visualization tools such as a **Shutdown Timeline**, **Shutdown Calendar**, and **Capacity Map**. It also features **Weekly Reviews**, **Monthly Reflections**, and an **Insight Generator** to consolidate and apply learnings.

### Technical Implementation
- **PWA Support**: The application is a Progressive Web App (PWA), enabling offline use and installation on mobile devices.
- **Mobile-First Design**: Responsive layouts and touch-friendly interfaces ensure usability across devices.
- **Enhanced Security**: Optional session-based password lock for data privacy.
- **UI/UX**: Emphasizes an ND-friendly design with calm, low-clutter interfaces, three theme options (Calm Light, Dark Mode, High Contrast), large spacing, and minimal, subtle animations. Accessibility features include reduced motion support and improved focus states.
- **Performance**: Utilizes in-memory caching for localStorage reads, debounced writes, and optimized memo dependencies.
- **Error Handling**: Implements `ErrorBoundary` and `PageErrorBoundary` for robust error management.

## Routes

### Main Routes
- `/` - Custom Dashboard (widget-based)
- `/classic` - Classic Dashboard (fixed layout)
- `/manual` - Operating Manual
- `/cycle/new` - New Cycle Entry (TRACE/RESET/CLEAR)
- `/timeline` - Shutdown Timeline
- `/history` - Cycle History
- `/experiments` - Experiments Tracker
- `/protocols` - Protocol Library
- `/settings` - Settings & Preferences
- `/contact` - Contact Page

### Analysis Routes
- `/analysis` - Pattern Analysis
- `/pattern-lab` - Advanced Pattern Lab (v11)
- `/insights` - Insight Inbox (v11)
- `/weekly-review` - Weekly Review
- `/monthly-reflection` - Monthly Reflection
- `/insight-generator` - Insight Generator
- `/om-update` - OM Auto-Update Helper

### Visualization Routes
- `/calendar` - Shutdown Calendar
- `/capacity-map` - Capacity Map

### Practitioner Routes (v7)
- `/profiles` - Client Profiles Management (Practitioner Mode only)
- `/session/:profileId` - Individual Session View

### Subscription Routes (v8)
- `/subscription` - Subscription Settings and Plan Management

### Builder Routes (v9)
- `/templates` - Template Builder
- `/packs` - Protocol Pack Manager  
- `/gallery` - Gallery View (templates and packs)

## External Dependencies
- **React**: Frontend JavaScript library.
- **TypeScript**: Typed superset of JavaScript.
- **Wouter**: Small routing library.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Recharts**: Charting library for data visualization.
- **Framer Motion**: Animation library.
- **date-fns**: JavaScript date utility library.
- **localStorage**: Browser API for all client-side data persistence.
