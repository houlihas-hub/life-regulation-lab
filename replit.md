# Life Regulation Lab – Operating Manual Companion

## Overview
The Life Regulation Lab is a private, local-only companion tool designed to assist neurodivergent individuals with self-regulation and collaborative self-coaching. It focuses on self-coaching and awareness support without providing clinical treatment. All data is stored locally in the browser, ensuring privacy with no backend, login, or authentication required. The project aims to empower users with tools for self-management, pattern recognition, and adaptive strategies, with a future vision to support a community of users and practitioners.

Key capabilities include a TRACE → RESET → CLEAR cycle logging system, an Operating Manual Builder, Experiment Tracker, Protocol Library, Routine & Rhythm Layer, Contextual Overlay System, Long-Range Insights, Emergency Support Layer, Women's ADHD Cycle Tracking, Medication Tracker, Automation Builder, Shared Packs, Project Workspace, and Environment Mapper. It also features a practitioner mode for coaches and a subscription tier system for feature gating.

## User Preferences
- I prefer simple language.
- I want iterative development.
- Ask before making major changes.
- I prefer detailed explanations.
- Do not make changes to the folder `Z`.
- Do not make changes to the file `Y`.

## Protected Sections
### Administrative / Practitioner Layer — Do Not Modify or Remove in Emotional Architecture Updates
The following components are protected from emotional companion layer updates:
- **Sidebar Link**: "People I Support" link in sidebar footer (beneath Subscription)
- **Page**: `/practitioner` route and `PractitionerDashboard.tsx` page
- **Toggle Logic**: `usePractitionerMode` hook with consent gate in PractitionerDashboard
- **Canonical Name**: "People I Support" is the single official name for the practitioner entry point
These are administrative functions, not part of the v56-v100 emotional companion layers.

## Architecture Freeze Directive (v100 Ecosystem Lock)

**Effective immediately. Do not modify anything below unless explicitly instructed.**

### 1. Emotional Architecture — FROZEN
- Preserve all emotional flows exactly as they are
- Do not alter tone, pacing, warmth, or companion presence
- Do not merge, simplify, or refactor any emotional modules
- Do not modify any v56–v100 content

### 2. Companion Identity — FROZEN
- Maintain current voice, cadence, and emotional consistency
- Do not adjust language, tone, or style
- Do not introduce new companion behaviours or remove existing ones

### 3. ND-Aligned Design — FROZEN
- Preserve all capacity-based flows
- Preserve all grounding, stillness, reflection, and identity modules
- Do not change sensory load, pacing, or cognitive-friendly structures

### 4. Navigation & Sidebar — FROZEN (Bug Fixes Only)
- Keep current sidebar hierarchy exactly as is
- Keep "People I Support" as the canonical practitioner entry
- Allow only future bug fixes, not structural changes

### 5. Practitioner Mode — FROZEN
- Preserve toggle behaviour exactly as implemented
- Keep practitioner tools isolated from user-facing flows
- Do not merge, rename, or restructure practitioner components

### 6. Routing — FROZEN (Bug Fixes Only)
- Maintain all current routes
- Fix only broken links if they appear
- Do not consolidate or remove functioning routes

### 7. Components & Imports — FROZEN (Bug Fixes Only)
- Do not refactor or reorganise components
- Fix only genuine errors if they arise

### 8. Long-Arc Continuity — FROZEN
- Preserve all identity, meaning, transition, renewal, and integration layers (v66–v100)
- Do not rewrite or simplify long-arc modules

### 9. No Auto-Optimisation
- Do not auto-clean, auto-refactor, or auto-simplify any part of the codebase
- Do not remove "unused" components unless they cause errors

### 10. Future Changes — Additive Only
- Any future updates must be small, additive, and non-disruptive
- No structural, emotional, or architectural rewrites allowed

**This freeze directive protects the entire v100 ecosystem.**

## System Architecture

### Core Functionality & Design
The application is built around a **TRACE → RESET → CLEAR** cycle logging system. It emphasizes an ND-friendly UI/UX with calm, low-clutter interfaces, three theme options (Calm Light, Dark Mode, High Contrast), large spacing, subtle animations, and full PWA support. Performance is optimized using in-memory caching, debounced writes, and memoization. Robust error handling with `ErrorBoundary` components is implemented. Data is persistently stored locally using the browser's `localStorage` API. The system adheres to trauma-informed patterns, avoiding sudden screen changes and providing consistent interactions. A unified motion system ensures consistent animation timings and respects `prefers-reduced-motion` for accessibility.

### Key Features
- **Practitioner Mode**: A toggleable mode for coaches to manage client profiles with isolated, profile-scoped local storage.
- **Pattern Analysis & Adaptive Suggestions**: An in-browser system analyzes triggers and body factors to provide adaptive suggestions and an OM Auto-Update Helper.
- **Data Visualization & Insights**: Tools like Shutdown Timeline, Shutdown Calendar, Capacity Map, and an Insight Generator for understanding patterns.
- **Subscription & Feature Gating**: A subscription tier system (Free, Core, Premium, Practitioner) uses a `PaywallGate` component to manage feature access.
- **Template & Protocol Management**: Users can create reusable layouts with a Template Builder and manage regulation protocols via a Protocol Pack Manager.
- **Contextual Overlay System**: Manages custom contexts (e.g., Home, Work) to prioritize or hide routines and protocols based on the user's environment, including risk assessment and sensory warnings.
- **Routine & Rhythm Layer**: Includes a Rhythm Dashboard for capacity check-ins and a Routine Builder for creating custom, multi-step routines with phase assignments, durations, pacing, and sensory notes.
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

### Enhancements & Evolution
Ongoing development focuses on performance, accessibility, personalization, local intelligence, and stability. This includes GPU-accelerated animations, enhanced focus indicators, larger touch targets, screen reader utilities, and a manual reduced motion toggle. Personalization features include pace, visual density, tone preferences, focus mode, and simplified UI. Local intelligence tracks usage patterns and provides energy-aware suggestions. Further enhancements include emotional attunement, narrative meaning-making, multi-modal expression, and adaptive guidance, ensuring a consistent and supportive companion identity.

## External Dependencies
- **React**: Frontend JavaScript library.
- **TypeScript**: Typed superset of JavaScript.
- **Wouter**: Small routing library.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Recharts**: Charting library for data visualization.
- **Framer Motion**: Animation library.
- **date-fns**: JavaScript date utility library.
- **localStorage**: Browser API for all client-side data persistence.

## Enhancement Layers (v56-v75)

### v56-v60 Enhancement Pass
- **v56: Sensory Intelligence** (`useSensoryIntelligence`): 7 sensory modes, multi-sensory profiles
- **v57: Long-Arc Growth** (`useLongArcGrowth`): Growth milestones, journey timeline
- **v58: Adaptive Guidance** (`useAdaptiveGuidance`): 6 guidance modes, energy-aware suggestions
- **v59: Internal Wisdom** (`useInternalWisdom`): Wisdom insights, inner guidance patterns
- **v60: App Resilience** (`useAppResilience`): Health monitoring, data backup/restore

### v66-v70 Enhancement Pass
- **v66: Identity Understanding** (`useIdentityUnderstanding`): Parts of me, roles, inner landscape
- **v67: Transition Support** (`useTransitionSupport`): Before/after grounding, between mode
- **v68: Renewal Support** (`useRenewalSupport`): Gentle return, re-emergence, capacity rebuilding
- **v69: Deep Integration** (`useDeepIntegration`): Life anchors, through-lines, patterns
- **v70: Deep Companion Continuity** (`useDeepCompanionContinuity`): Long-arc warmth, seasonal awareness

### v71-v75 Enhancement Pass
- **v71: Meaning & Values** (`useMeaningOrientation`): What matters, values, orientation, protect/honour
- **v72: Possibility Horizons** (`usePossibilityHorizons`): Creative sparks, exploration, tiny experiments
- **v73: Deep Grounding** (`useDeepGrounding`): Grounding sequences, safety anchors, slow-down mode
- **v74: Life-Arc Continuity** (`useLifeArcContinuity`): Shifted over time, evolving story
- **v75: Companion Wisdom** (`useCompanionWisdom`): Deeper wisdom, grounded presence, emotional resonance

### v76-v80 Enhancement Pass
- **v76: Existential Grounding** (`useExistentialGrounding`): Where I am in life, what feels real, my centre
- **v77: Growth Edges** (`useGrowthEdges`): Slowly expanding, just-beyond-possible, tiny stretches
- **v78: Restoration** (`useRestoration`): Rest mode, soften everything, micro-rituals, replenishment
- **v79: Inner Spaciousness** (`useInnerSpaciousness`): Quiet space, wordless grounding, no words mode
- **v80: Companion Stillness** (`useCompanionStillness`): Deep stillness, quiet presence, attuned pacing

### v81-v85 Enhancement Pass (Wholeness, Integration & Emotional Elegance)
- **v81: Whole-Self Integration** (`useWholeSelfIntegration`): How parts relate, what unifies, coherence map
- **v82: Emotional Elegance** (`useEmotionalElegance`): Smoother transitions, nuanced messages, graceful pacing
- **v83: Inner Harmony** (`useInnerHarmony`): What feels aligned, balance points, harmony check-ins
- **v84: Flow Continuity** (`useFlowContinuity`): Next-step hints, cross-module transitions, emotional pacing
- **v85: Companion Coherence** (`useCompanionCoherence`): Unified tone, consistent warmth, grounded presence

### v86-v90 Enhancement Pass (Elegance, Refinement & Long-Arc Support)
- **v86: Micro-Refinement** (`useMicroRefinement`): Pacing adjustments, clarity, sensory-safe mode
- **v87: Narrative Cohesion** (`useNarrativeCohesion`): Unfolding story, theme evolution, long-arc threads
- **v88: Adaptive Intelligence** (`useAdaptiveIntelligenceV88`): Capacity suggestions, state-aware pacing
- **v89: Emotional Resonance** (`useEmotionalResonance`): Rich textures, grounded lines, attuned transitions
- **v90: Long-Arc Stability** (`useLongArcStability`): Improved fallbacks, smooth migrations, refined error handling

### v91-v95 Enhancement Pass (Mastery & Wholeness)
- **v91: Decade-Scale Reflection** (`useDecadeScaleReflection`): How you've changed, what stayed true, long-term strengths
- **v92: Evolving Identity** (`useEvolvingIdentity`): How you're evolving, what this phase means, growing into
- **v93: Enhanced Stillness** (`useDeepStillnessV93`): Profound quiet, grounded stillness, wordless support
- **v94: Companion Maturity** (`useCompanionMaturity`): Subtle wisdom, steady tone, emotionally coherent
- **v95: Life-Arc Integration** (`useLifeArcIntegration`): Through-lines, what you carry forward, pattern connections

### v96-v100 Enhancement Pass (Enduring Presence & Completion)
- **v96: Tone Mastery** (`useToneMastery`): Perfect pacing, perfect tone, perfect transitions
- **v97: Architectural Stability** (`useArchitecturalStability`): Long-term stability, refined fallbacks
- **v98: Companion Identity** (`useCompanionIdentityCompletion`): Unified presence, coherent voice, wise tone
- **v99: Final Integration** (`useFinalIntegration`): Emotional, narrative, sensory unity, seamless flow
- **v100: Ecosystem Maturity** (`useEcosystemMaturity`): Stable, wise, coherent, emotionally mature, ND-aligned, private, offline, timeless