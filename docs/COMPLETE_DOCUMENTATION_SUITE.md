# Life Regulation Lab — Complete Documentation Suite

**Version:** v100 Ecosystem  
**Status:** Architecture Frozen  
**Last Updated:** February 2026

---

# Table of Contents

1. [App Overview Manual](#1-app-overview-manual)
2. [Navigation & Layout Manual](#2-navigation--layout-manual)
3. [Emotional Architecture Manual](#3-emotional-architecture-manual)
4. [Long-Arc Modules Manual](#4-long-arc-modules-manual)
5. [Support Mode Manual](#5-support-mode-manual)
6. [Settings & Personalisation Manual](#6-settings--personalisation-manual)
7. [Data & Privacy Manual](#7-data--privacy-manual)
8. [Accessibility Manual](#8-accessibility-manual)
9. [Troubleshooting Manual](#9-troubleshooting-manual)
10. [Governance Manual](#10-governance-manual)
11. [Release Notes](#11-release-notes)
12. [Quick Reference Cards](#12-quick-reference-cards)
13. [Onboarding Guide](#13-onboarding-guide)
14. [Design Philosophy Manual](#14-design-philosophy-manual)

---

# 1. App Overview Manual

## Purpose

The Life Regulation Lab is a private, local-only companion tool designed to assist neurodivergent individuals with self-regulation and collaborative self-coaching. It provides a warm, supportive environment for understanding patterns, building awareness, and developing adaptive strategies.

## Core Philosophy

- **Self-coaching, not clinical treatment**: The app supports awareness and self-management, never replacing professional care
- **Privacy first**: All data stays local in the browser—no accounts, no tracking, no external servers
- **User autonomy**: You control your data, your pace, and your experience
- **Neurodivergent-friendly**: Designed with ND needs at the centre—low cognitive load, predictable interactions, sensory awareness
- **Warm companionship**: The app feels like a supportive presence, not a clinical tool

## Emotional Architecture

The app is built around a layered emotional system (v56-v100) that provides:

- Consistent companion presence
- Capacity-aware pacing
- Grounding and stillness support
- Long-arc continuity (identity, meaning, transitions, renewal)
- Sensory intelligence
- Adaptive guidance

## ND-Friendly Design Principles

| Principle | Implementation |
|-----------|----------------|
| Low cognitive load | Clean interfaces, clear hierarchy, minimal clutter |
| Predictability | Consistent navigation, stable patterns, no surprises |
| Sensory awareness | Theme options, motion controls, gentle transitions |
| Capacity respect | Energy-aware suggestions, pace control, rest support |
| Safe interactions | No sudden changes, grounding always available |

## Major Modules

### Core Regulation
- **Regulation Loop**: TRACE → RESET → CLEAR cycle for processing experiences
- **Guides Library**: Reusable protocols and strategies
- **Support Card**: Emergency grounding and crisis support

### Daily Life
- **New Entry**: Log experiences and body factors
- **Timeline**: Visual history of entries
- **Cycle Patterns**: Women's ADHD cycle tracking
- **My Meds**: Medication tracking
- **Capacity Map**: Energy and capacity visualization

### Self-Understanding
- **Understanding Myself**: Operating Manual Builder
- **Experiments**: Track what works and what doesn't
- **Patterns**: Analyse triggers and correlations
- **Insights**: Receive and review pattern insights
- **Reflections**: Weekly and monthly review

### Tools & Sharing
- **Guide Manager**: Create and organize protocols
- **Routine Builder**: Build multi-step routines
- **Template Builder**: Create reusable layouts
- **Shared Guides**: Collaborate with others
- **Projects**: ND-friendly task management
- **Spaces**: Environment mapping with sensory profiles

### Support Mode
- **People I Support**: Dashboard for coaches and helpers
- **Client Profiles**: Manage multiple profiles (Premium+)
- **Session Views**: Collaborative session tools

## Conceptual Structure

```
┌─────────────────────────────────────────────┐
│           Emotional Architecture            │
│         (v56-v100 Companion Layers)         │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐     │
│  │ Regulate│  │  Track  │  │Understand│     │
│  │         │  │         │  │         │     │
│  │ Loop    │  │ Entries │  │ Manual  │     │
│  │ Guides  │  │ Cycles  │  │ Patterns│     │
│  │ Support │  │ Meds    │  │ Insights│     │
│  └─────────┘  └─────────┘  └─────────┘     │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │           Support Mode              │   │
│  │  (People I Support Dashboard)       │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│            Local Storage Layer              │
│         (Privacy-First Persistence)         │
└─────────────────────────────────────────────┘
```

---

# 2. Navigation & Layout Manual

## Sidebar Structure

The sidebar is the primary navigation system, organized into collapsible groups:

### Home Section
| Item | Path | Description |
|------|------|-------------|
| Dashboard | `/` | Daily check-in with widgets |
| Classic View | `/classic` | Traditional layout |
| Rhythm Dashboard | `/rhythm` | Capacity and rhythm view |
| Context Dashboard | `/context` | Context-aware view |

### Regulation Section
| Item | Path | Description |
|------|------|-------------|
| Regulation | `/regulation-loop` | TRACE → RESET → CLEAR cycle |
| Guides | `/protocols` | Protocol library |
| Support Card | `/emergency` | Emergency support |

### Daily Life Section
| Item | Path | Description |
|------|------|-------------|
| New Entry | `/cycle/new` | Log new entry |
| Timeline | `/timeline` | Entry history |
| Cycle Patterns | `/cycle-tracking` | Cycle tracking |
| My Meds | `/medications` | Medication tracker |
| History | `/history` | Full history |
| Rest Calendar | `/calendar` | Calendar view |
| Capacity Map | `/capacity-map` | Capacity visualization |

### Self-Understanding Section
| Item | Path | Description |
|------|------|-------------|
| Understanding Myself | `/manual` | Operating Manual |
| Experiments | `/experiments` | Experiment tracker |
| Gallery | `/gallery` | Visual gallery |
| Guide Library | `/pack-library` | Browse guides |
| Weekly Reflection | `/weekly-review` | Weekly review |
| Monthly Reflection | `/monthly-reflection` | Monthly review |
| Insight Inbox | `/insights` | View insights |
| Insight Helper | `/insight-generator` | Generate insights |
| Self-Update Helper | `/om-update` | Update suggestions |
| Patterns | `/analysis` | Pattern analysis |
| Pattern Explorer | `/pattern-lab` | Deep pattern exploration |
| Seasonal Patterns | `/seasonal` | Seasonal dashboard |
| Long-Range View | `/long-range-timeline` | Long-term timeline |

### Tools & Sharing Section
| Item | Path | Description |
|------|------|-------------|
| Guide Manager | `/packs` | Manage protocol packs |
| Routine Builder | `/routines` | Build routines |
| Template Builder | `/templates` | Create templates |
| Helpers | `/automations` | Automation builder |
| Shared Guides | `/shared-packs` | Collaborative packs |
| Projects | `/projects` | Project workspace |
| Spaces | `/environments` | Environment mapper |
| Settings & Export | `/settings-export` | Export tools |

### Sidebar Footer
| Item | Path | Description |
|------|------|-------------|
| Subscription | `/subscription` | Manage subscription |
| People I Support | `/practitioner` | Support Mode dashboard |
| Contact | `/contact` | Contact information |
| Settings | `/settings` | App settings |

## Page Hierarchy

```
Root (/)
├── Dashboards
│   ├── Daily Check-In (/)
│   ├── Classic View (/classic)
│   ├── Rhythm Dashboard (/rhythm)
│   └── Context Dashboard (/context)
├── Regulation
│   ├── Regulation Loop (/regulation-loop)
│   ├── Guides (/protocols)
│   └── Emergency (/emergency)
├── Daily Life
│   ├── Entries (/cycle/new, /timeline, /history)
│   ├── Tracking (/cycle-tracking, /medications)
│   └── Views (/calendar, /capacity-map)
├── Self-Understanding
│   ├── Manual (/manual)
│   ├── Analysis (/analysis, /pattern-lab, /insights)
│   └── Reflection (/weekly-review, /monthly-reflection)
├── Tools
│   ├── Builders (/routines, /templates, /packs)
│   ├── Sharing (/shared-packs)
│   └── Projects (/projects, /environments)
└── Support Mode (/practitioner)
```

## How Users Move Through the App

1. **Daily Flow**: Dashboard → Log Entry → View Timeline
2. **Regulation Flow**: Feel dysregulated → Regulation Loop → Apply Guide → Return to calm
3. **Understanding Flow**: Notice pattern → Pattern Lab → Update Manual → Create Experiment
4. **Support Flow**: Enable Support Mode → View Dashboard → Export Summary

---

# 3. Emotional Architecture Manual

## Companion Presence

The app maintains a consistent, warm companion presence throughout all interactions. This presence:

- Speaks in supportive, encouraging language
- Acknowledges difficulty without judgment
- Offers gentle guidance rather than directives
- Respects user pace and capacity
- Remains steady across all modules

## Tone and Pacing

### Tone Characteristics
| Quality | Description |
|---------|-------------|
| Warm | Language that feels caring, not clinical |
| Gentle | Suggestions, not commands |
| Honest | Clear about what the app can and cannot do |
| Encouraging | Acknowledges effort and progress |
| Neutral | No judgment of experiences or choices |

### Pacing Principles
- Animations are subtle and can be disabled
- Transitions are smooth, never jarring
- Content loads progressively
- Users control their own pace
- No timers or pressure

## Safety Principles

1. **No sudden changes**: UI remains predictable
2. **Grounding always available**: Emergency support accessible from any page
3. **Exit points visible**: Clear ways to pause or leave any flow
4. **Consent-based features**: Support Mode requires explicit opt-in
5. **Local data only**: No external transmission of sensitive information

## ND-Friendly Interaction Patterns

| Pattern | Implementation |
|---------|----------------|
| Clear hierarchy | Visual weight guides attention |
| Consistent placement | Elements appear in expected locations |
| Minimal cognitive load | One primary action per view |
| Forgiving interactions | Easy to undo, easy to skip |
| Sensory awareness | Low contrast options, motion controls |

## Emotional Module Relationships

```
┌─────────────────────────────────────────────┐
│              Surface Layer                  │
│    (Daily interactions, UI responses)       │
├─────────────────────────────────────────────┤
│           Adaptive Layer (v56-60)           │
│  Sensory Intelligence • Adaptive Guidance   │
│  Internal Wisdom • App Resilience           │
├─────────────────────────────────────────────┤
│          Integration Layer (v66-75)         │
│  Identity Understanding • Transition Support│
│  Renewal Support • Deep Integration         │
│  Meaning Orientation • Deep Grounding       │
├─────────────────────────────────────────────┤
│           Mastery Layer (v76-90)            │
│  Existential Grounding • Growth Edges       │
│  Restoration • Inner Spaciousness           │
│  Emotional Elegance • Flow Continuity       │
├─────────────────────────────────────────────┤
│          Completion Layer (v91-100)         │
│  Decade-Scale Reflection • Companion Maturity│
│  Life-Arc Integration • Ecosystem Maturity  │
└─────────────────────────────────────────────┘
```

## Why the System Feels the Way It Does

The emotional architecture creates a sense of:

- **Safety**: Through predictability and consent-based features
- **Companionship**: Through warm language and consistent presence
- **Agency**: Through user control and visible choices
- **Growth**: Through gentle pattern recognition and insight
- **Rest**: Through capacity awareness and stillness support

---

# 4. Long-Arc Modules Manual

## Overview

Long-arc modules support sustained growth and self-understanding over time. They track patterns across weeks, months, and years—not just moments.

---

## 4.1 Identity Module

### Purpose
Help users understand and articulate who they are, including how different parts of themselves show up in different contexts.

### Emotional Goals
- Create space for self-recognition
- Honour complexity without overwhelm
- Support integration of different aspects of self

### Structure
- **Parts of Me**: Identify and name different internal parts
- **Roles**: Recognise the roles you play in life
- **Inner Landscape**: Map your internal world
- **Core Identity**: What stays true across contexts

### Ecosystem Integration
- Connects to Operating Manual
- Informs adaptive guidance
- Supports transition work

---

## 4.2 Meaning Module

### Purpose
Help users connect with what matters to them—values, purpose, and orientation.

### Emotional Goals
- Ground decisions in personal values
- Create coherence between actions and meaning
- Support gentle exploration of purpose

### Structure
- **What Matters**: Identify core values
- **Orientation**: Where you're pointing
- **Protect/Honour**: What you want to protect
- **Through-Lines**: Themes that persist

### Ecosystem Integration
- Informs experiment design
- Guides protocol selection
- Supports reflection work

---

## 4.3 Transitions Module

### Purpose
Support users through changes—between contexts, states, or life phases.

### Emotional Goals
- Reduce transition friction
- Provide grounding during change
- Honour the liminal space

### Structure
- **Before Grounding**: Prepare for transitions
- **Between Mode**: Support during the shift
- **After Grounding**: Land in the new state
- **Transition Patterns**: Recognise what helps

### Ecosystem Integration
- Informs routine suggestions
- Supports context switching
- Connects to capacity tracking

---

## 4.4 Renewal Module

### Purpose
Support return from shutdown, burnout, or extended difficulty.

### Emotional Goals
- Create safety for re-emergence
- Honour slow recovery
- Support capacity rebuilding

### Structure
- **Gentle Return**: Very small first steps
- **Re-emergence**: Gradually expanding
- **Capacity Rebuilding**: Sustainable recovery
- **Rest Mode**: Permission to pause

### Ecosystem Integration
- Informs emergency support
- Guides capacity suggestions
- Supports medication tracking context

---

## 4.5 Stillness Module

### Purpose
Provide space for quiet, wordless presence when that's what's needed.

### Emotional Goals
- Reduce pressure to process
- Create genuine quiet
- Honour non-verbal states

### Structure
- **Quiet Space**: Minimal UI mode
- **Wordless Grounding**: Non-verbal support
- **No Words Mode**: Text-free interface
- **Deep Stillness**: Extended quiet

### Ecosystem Integration
- Accessible from emergency support
- Informs reduced-stimulus modes
- Supports sensory overwhelm recovery

---

## 4.6 Integration Module

### Purpose
Help users connect experiences, patterns, and insights into coherent understanding.

### Emotional Goals
- Create narrative coherence
- Support pattern recognition
- Honour the arc of growth

### Structure
- **Life Anchors**: Stable reference points
- **Through-Lines**: Persistent themes
- **Pattern Connections**: How things relate
- **What You Carry Forward**: Wisdom gained

### Ecosystem Integration
- Informs insight generation
- Supports monthly reflection
- Connects to Operating Manual updates

---

# 5. Support Mode Manual

## What It Is

Support Mode (formerly Practitioner Mode) provides tools for coaches, therapists, helpers, and supporters who work with others using the Life Regulation Lab. It creates a read-only summary view of patterns and progress that can support collaborative coaching conversations.

## How It Works

Support Mode is accessed through "People I Support" in the sidebar footer. It requires explicit opt-in via a toggle.

### Access Flow
```
Sidebar Footer → "People I Support" → Toggle → Dashboard
```

## OFF vs ON Behaviour

| State | Toggle | Badge | Content |
|-------|--------|-------|---------|
| **OFF** | Visible at top | "Inactive" | Consent gate with information |
| **ON** | Visible at top | "Active" | Full dashboard with sections |

### OFF State
When Support Mode is OFF:
- Toggle card appears at top of page
- Badge shows "Inactive"
- Consent gate displays information about the feature
- Dashboard sections are hidden
- No data is exposed

### ON State
When Support Mode is ON:
- Toggle card remains at top
- Badge shows "Active"
- Full dashboard appears:
  - Client Summary
  - Regulation Loop Usage
  - Protocol Usage
  - Recent Activity
  - Symptom Logs
  - Medication Notes
  - Capacity Trends
  - Cycle Correlations
  - Recent Patterns
  - Emergency Usage
- Export Summary button available

## Dashboard Overview

### Client Summary Section
- Days Active
- Loops Completed
- Protocols Used
- Session Notes (editable)

### Usage Sections
Each collapsible section shows:
- Recent usage statistics
- Patterns and trends
- Helpful context for coaching conversations

### Export
The "Export Summary" button allows creating a shareable summary for collaborative review.

## Consent Gate

Before Support Mode can be enabled, users see a consent gate explaining:

1. **What the view includes**: Pattern summaries, guides, notes
2. **Privacy and safety**: All data stays local
3. **Important note**: This is for self-coaching support, not clinical treatment

## Toggle Behaviour

- Toggle is ALWAYS visible when on the People I Support page
- State persists in localStorage
- Toggling ON immediately shows dashboard
- Toggling OFF immediately hides dashboard
- No confirmation required (easy to toggle back)

## Naming Conventions

| Internal Name | User-Facing Name |
|---------------|------------------|
| `usePractitionerMode` | Support Mode |
| `/practitioner` | People I Support |
| `PractitionerDashboard` | People I Support (page) |
| `isPractitionerMode` | (not shown to users) |

## Boundaries and Governance

### What Support Mode Is
- A read-only summary view
- A tool for collaborative conversations
- A way to share patterns with trusted supporters

### What Support Mode Is NOT
- A diagnostic tool
- A treatment system
- A way to monitor someone without consent
- A replacement for professional care

### Data Boundaries
- All data remains local
- Nothing is transmitted externally
- User controls what to export
- Supporter sees summarised view only

---

# 6. Settings & Personalisation Manual

## Settings Page Overview

The Settings page (`/settings`) provides comprehensive control over the app experience.

## Appearance Section

### Theme Options
- **Calm Light**: Soft, warm light theme
- **Dark Mode**: Comfortable dark theme
- **High Contrast**: Accessibility-focused contrast

### Visual Preferences
- Font size adjustment
- Animation/motion controls
- Reduced motion option
- Visual density settings

## Personalisation Options

### Pace Settings
Control the app's pacing:
- Gentle (slower, more space)
- Balanced (default)
- Direct (faster, less padding)

### Tone Settings
Adjust companion voice:
- Warm (maximum warmth)
- Neutral (balanced)
- Direct (minimal embellishment)

### Focus Mode
Simplify the interface:
- Hide non-essential elements
- Reduce visual complexity
- Streamline navigation

## What Users Can Change

| Setting | Changeable | Notes |
|---------|------------|-------|
| Theme | Yes | Three options |
| Font size | Yes | Range of sizes |
| Motion | Yes | Can disable |
| Pace | Yes | Three levels |
| Tone | Yes | Three levels |
| Support Mode | Yes | Toggle on/off |
| Data export | Yes | Full control |
| Password lock | Yes | Optional |

## What Users Cannot Change

| Setting | Fixed | Reason |
|---------|-------|--------|
| Local storage | Fixed | Privacy architecture |
| Emotional flows | Fixed | Frozen in v100 |
| Navigation structure | Fixed | Stability |
| Companion presence | Fixed | Core identity |

## Subscription Tiers

### Free
- Core regulation tools
- Basic tracking
- Emergency support

### Core
- Pattern analysis
- Cycle tracking
- Medication tracking
- Weekly insights

### Premium
- Full experiment tracking
- Advanced analysis
- All reflection tools
- Template builder

### Practitioner (Support)
- Client profiles
- Session views
- Professional tools
- Export features

---

# 7. Data & Privacy Manual

## Local Data Approach

### Core Principle
All data stays on your device. The Life Regulation Lab uses browser localStorage for all persistence. Nothing is ever sent to external servers.

### What This Means
- Your entries, patterns, and notes exist only in your browser
- No account is required
- No login means no external authentication
- No analytics or tracking
- No data mining

## User Control

### You Control
- What you log
- What you export
- What you share
- When you delete
- Password protection

### Export Options
- Download all data as files
- Export specific sections
- Create shareable summaries
- Backup and restore

### Deletion
- Clear all data option
- Selective deletion
- No cloud copies to worry about

## Transparency

### What the App Knows
- Only what you enter
- Only stored locally
- Never transmitted

### What the App Cannot Do
- Send data externally
- Create accounts
- Track usage patterns remotely
- Share information with third parties

## Boundaries

### Data Boundaries
| Boundary | Description |
|----------|-------------|
| No external transmission | Data never leaves device |
| No account linking | No external identity |
| No analytics | No usage tracking |
| No cookies for tracking | Only essential storage |

### Use Boundaries
- This is a self-coaching tool
- Not a diagnostic system
- Not a treatment platform
- Not a medical record

---

# 8. Accessibility Manual

## Cognitive Load

### Reducing Load
- One primary action per view
- Clear visual hierarchy
- Consistent navigation
- Predictable interactions
- Progressive disclosure

### Supporting Processing
- Information chunking
- Collapsible sections
- Step-by-step flows
- Clear labels

## Predictability

### Consistent Elements
- Sidebar always available
- Navigation in same location
- Actions work the same way
- Patterns repeat across pages

### No Surprises
- No popup modals without warning
- No auto-playing media
- No sudden navigation
- No disappearing elements

## Colour Contrast

### Theme Options
| Theme | Purpose |
|-------|---------|
| Calm Light | Comfortable everyday use |
| Dark Mode | Reduced eye strain |
| High Contrast | Maximum readability |

### Contrast Standards
- Text meets WCAG AA minimum
- Interactive elements clearly visible
- Status indicators distinguishable
- Focus states visible

## Motion

### Motion Controls
- Animations can be disabled
- Respects `prefers-reduced-motion`
- Manual toggle available
- Essential motion only when reduced

### Animation Principles
- Subtle, not distracting
- Purposeful, not decorative
- Consistent timing
- Never blocking

## Language Clarity

### Writing Principles
- Plain language throughout
- Short sentences
- Clear headings
- Avoid jargon
- Explain when technical terms needed

### Supportive Tone
- Encouraging, not demanding
- Options, not requirements
- Acknowledgment, not judgment

## Interaction Simplicity

### Simple Interactions
- Large touch targets
- Clear clickable areas
- Obvious buttons
- Forgiving inputs

### Forgiving Design
- Easy to undo
- Easy to skip
- Clear exit points
- No penalties for exploration

---

# 9. Troubleshooting Manual

## Navigation Problems

### Sidebar Not Visible
**Symptom**: Sidebar collapsed or missing

**Safe Diagnostic Steps**:
1. Look for sidebar toggle icon (top-left)
2. Click to expand sidebar
3. Check browser window width (may auto-collapse on mobile)

### Links Not Working
**Symptom**: Clicking navigation doesn't change page

**Safe Diagnostic Steps**:
1. Check browser console for errors
2. Try refreshing the page
3. Clear browser cache if persistent

## Missing Components

### Section Not Appearing
**Symptom**: Expected content area is blank

**Safe Diagnostic Steps**:
1. Check if section is collapsible (look for chevron)
2. Verify subscription tier has access
3. Check if feature requires toggle (e.g., Support Mode)

### Widget Missing from Dashboard
**Symptom**: Dashboard widget disappeared

**Safe Diagnostic Steps**:
1. Look for "Add Widget" option
2. Check widget visibility in settings
3. Try "Manage" to reorganise

## UI Drift

### Styles Looking Wrong
**Symptom**: Colours, fonts, or spacing seem off

**Safe Diagnostic Steps**:
1. Check current theme in Settings
2. Try switching themes and back
3. Hard refresh browser (Ctrl+Shift+R)

### Layout Broken
**Symptom**: Elements overlapping or misaligned

**Safe Diagnostic Steps**:
1. Resize browser window
2. Check zoom level (should be 100%)
3. Try different browser

## Toggle Issues

### Support Mode Toggle Not Working
**Symptom**: Toggle clicks but nothing changes

**Safe Diagnostic Steps**:
1. Wait for state to update (may be brief delay)
2. Refresh page and try again
3. Check browser localStorage is enabled

### Settings Not Saving
**Symptom**: Preferences reset after refresh

**Safe Diagnostic Steps**:
1. Check browser allows localStorage
2. Check for private/incognito mode
3. Verify no browser extensions blocking storage

## Layout Anomalies

### Mobile Layout Issues
**Symptom**: Content cut off or overlapping on mobile

**Safe Diagnostic Steps**:
1. Rotate device to check orientation
2. Scroll to find hidden content
3. Try expanding/collapsing sidebar

### Print Layout Problems
**Symptom**: Print preview looks wrong

**Safe Diagnostic Steps**:
1. Use built-in export features instead
2. Check print margins in browser
3. Try different browser for printing

## Builder Preview Quirks

### Routine Preview Not Matching
**Symptom**: Built routine looks different in preview

**Safe Diagnostic Steps**:
1. Save routine first, then preview
2. Check all steps have required fields
3. Collapse and re-expand preview

### Template Not Applying
**Symptom**: Selected template doesn't appear

**Safe Diagnostic Steps**:
1. Verify template is saved
2. Check template is for correct type
3. Try selecting different template, then back

---

# 10. Governance Manual

## What Must Never Change

### Frozen Elements (v100 Lock)

| Element | Status | Reason |
|---------|--------|--------|
| Emotional architecture | FROZEN | Core identity |
| Companion voice/tone | FROZEN | User trust |
| Long-arc modules | FROZEN | Continuity |
| Navigation structure | FROZEN | Predictability |
| Privacy architecture | FROZEN | Safety |

### Protected Patterns
- TRACE → RESET → CLEAR cycle
- Capacity-based flows
- Grounding sequences
- Safety anchors
- Consent gates

## What Can Change Safely

### Additive Changes Only
- New optional features (off by default)
- Bug fixes
- Accessibility improvements
- Performance optimisation (invisible)

### Change Process
1. Identify genuine need
2. Confirm no emotional architecture impact
3. Implement as additive layer
4. Test thoroughly
5. Document change

## Naming Conventions

### User-Facing Names
| Feature | Name |
|---------|------|
| Practitioner features | "Support Mode" |
| Dashboard entry | "People I Support" |
| Emergency features | "Support Card" |
| Protocol library | "Guides" |

### Internal Names
- May retain technical names (e.g., `usePractitionerMode`)
- Do not expose to users
- Document mapping in this manual

## Structural Boundaries

### Do Not
- Merge emotional modules
- Consolidate long-arc layers
- Restructure navigation
- Remove functioning routes
- Change companion presence

### May Do
- Fix genuine bugs
- Add accessibility features
- Improve performance
- Add new optional modules

## Emotional Boundaries

### Preserve
- Warmth in all messaging
- Pace respect
- Capacity awareness
- Safe interactions
- Grounding availability

### Never Introduce
- Pressure or urgency
- Judgment language
- Clinical framing
- Performance metrics
- Gamification

## Version Discipline

### Version Meaning
- **v100**: Ecosystem freeze point
- **v101+**: Stewardship versions (maintenance only)

### Version Rules
- Major changes require new major version
- Bug fixes increment minor version
- Emotional architecture changes forbidden post-v100

## Stewardship Principles

1. **Preserve first**: Stability over innovation
2. **Additive only**: Never subtract or merge
3. **User trust**: Changes must not break expectations
4. **Document everything**: Future maintainers need context
5. **Test thoroughly**: Especially emotional flows

---

# 11. Release Notes

## What the App Is

The Life Regulation Lab is a private, local-only companion tool for neurodivergent self-regulation and collaborative self-coaching. It provides warm, supportive tools for understanding patterns, building awareness, and developing adaptive strategies.

## Major Features

### Core Regulation
- TRACE → RESET → CLEAR regulation cycle
- Guides library with customisable protocols
- Emergency support with grounding tools

### Tracking & Patterns
- Daily entries with body factors
- Cycle tracking for hormonal patterns
- Medication tracking
- Capacity mapping
- Pattern analysis with insights

### Self-Understanding
- Operating Manual builder
- Experiment tracker
- Weekly and monthly reflection
- Long-range timeline

### Tools & Building
- Routine builder
- Template builder
- Automation helpers
- Environment mapper
- Project workspace

### Support Mode
- Dashboard for coaches and helpers
- Session tools
- Export features

## Version History

### v1-v55: Foundation
- Core app structure
- Basic regulation tools
- Initial tracking features

### v56-v60: Adaptive Intelligence
- Sensory intelligence
- Long-arc growth
- Adaptive guidance
- Internal wisdom
- App resilience

### v66-v75: Deep Integration
- Identity understanding
- Transition support
- Renewal support
- Meaning orientation
- Companion wisdom

### v76-v90: Refinement
- Existential grounding
- Growth edges
- Restoration support
- Emotional elegance
- Long-arc stability

### v91-v100: Completion
- Decade-scale reflection
- Companion maturity
- Life-arc integration
- Ecosystem maturity

## What Was Stabilised in v100

- All emotional flows locked
- Companion identity frozen
- Navigation structure fixed
- Long-arc modules complete
- Privacy architecture finalised

## What v101 Introduces

v101 is a **stewardship version**, not a feature version:

- UI terminology updates (Practitioner → Support)
- Bug fixes only
- Documentation improvements
- No new features
- No architectural changes

---

# 12. Quick Reference Cards

## Navigation Quick Reference

```
┌─────────────────────────────────────┐
│         NAVIGATION BASICS           │
├─────────────────────────────────────┤
│ Sidebar: Main navigation (left)     │
│ Toggle: Top-left icon               │
│ Footer: Settings, Support, Contact  │
│                                     │
│ SHORTCUTS                           │
│ Dashboard: Click logo               │
│ Emergency: Top-right icon           │
│ Settings: Sidebar footer            │
└─────────────────────────────────────┘
```

## Support Mode Quick Reference

```
┌─────────────────────────────────────┐
│         SUPPORT MODE                │
├─────────────────────────────────────┤
│ Location: Sidebar footer →          │
│           "People I Support"        │
│                                     │
│ OFF: Toggle visible, consent gate   │
│ ON:  Toggle visible, dashboard      │
│                                     │
│ Toggle: Top of page, always visible │
│ Badge:  Active (green) / Inactive   │
│ Export: Top-right when ON           │
└─────────────────────────────────────┘
```

## Emotional Modules Quick Reference

```
┌─────────────────────────────────────┐
│       EMOTIONAL SUPPORT             │
├─────────────────────────────────────┤
│ Grounding: Always available         │
│ Stillness: Quiet mode option        │
│ Transitions: Between-state support  │
│ Renewal: Return from difficulty     │
│                                     │
│ Emergency: Top-right corner         │
│ Pace: User-controlled throughout    │
└─────────────────────────────────────┘
```

## Settings Quick Reference

```
┌─────────────────────────────────────┐
│           SETTINGS                  │
├─────────────────────────────────────┤
│ Theme: Calm Light / Dark / High     │
│ Motion: Can disable animations      │
│ Pace: Gentle / Balanced / Direct    │
│ Tone: Warm / Neutral / Direct       │
│                                     │
│ Location: Sidebar footer → Settings │
│ Export: Sidebar → Settings & Export │
└─────────────────────────────────────┘
```

## Key Workflows Quick Reference

```
┌─────────────────────────────────────┐
│        KEY WORKFLOWS                │
├─────────────────────────────────────┤
│ REGULATE                            │
│ Regulation Loop → Choose stage →    │
│ Work through → Apply guide → Done   │
│                                     │
│ LOG ENTRY                           │
│ New Entry → Fill factors →          │
│ Add notes → Save                    │
│                                     │
│ REVIEW PATTERNS                     │
│ Patterns → Select timeframe →       │
│ View analysis → Note insights       │
│                                     │
│ UPDATE MANUAL                       │
│ Understanding Myself → Edit →       │
│ Add/update sections → Save          │
└─────────────────────────────────────┘
```

---

# 13. Onboarding Guide

## Welcome to Life Regulation Lab

This is your private companion for understanding yourself and building self-regulation skills. Everything stays on your device. There's no account, no login, and no data leaves your browser.

## What This App Does

The Life Regulation Lab helps you:

- **Track patterns** in how you feel, what triggers you, and what helps
- **Regulate** using a gentle TRACE → RESET → CLEAR cycle
- **Understand yourself** through an Operating Manual you build over time
- **Experiment** with what works for you
- **Reflect** on weekly and monthly rhythms
- **Get support** when things are hard

## How to Navigate

### The Sidebar
Your main navigation is on the left. Click the toggle icon (top-left) to expand or collapse it.

### Key Areas
- **Dashboard**: Your daily starting point
- **Regulation**: When you need to process or calm
- **Daily Life**: Track entries and patterns
- **Self-Understanding**: Build your Operating Manual
- **Tools**: Create routines and protocols

### Footer Links
At the bottom of the sidebar:
- **Settings**: Customise your experience
- **People I Support**: Tools for coaches (optional)

## How to Use Each Major Area

### Start Your Day
1. Go to Dashboard
2. Check Today's Forecast
3. Log body factors (sleep, hydration, etc.)
4. Note your capacity level

### When You Need to Regulate
1. Go to Regulation (or click Support Card for emergency)
2. Choose where you are: TRACE, RESET, or CLEAR
3. Work through at your own pace
4. Apply a guide if helpful

### To Track Patterns
1. Log entries regularly in Daily Life
2. Check Patterns to see what emerges
3. Read insights in Insight Inbox
4. Update your Operating Manual

### To Build Understanding
1. Start with Understanding Myself
2. Add sections as you learn about yourself
3. Create Experiments to test ideas
4. Review weekly and monthly

## What to Expect Emotionally

This app is designed to feel:

- **Safe**: Predictable, no surprises
- **Warm**: Supportive language, not clinical
- **Respectful**: Your pace, your choices
- **Grounding**: Calm design, gentle transitions

If you feel overwhelmed:
- Use the Support Card (emergency icon, top-right)
- Take breaks whenever needed
- Everything will be here when you return

## Getting Started

### First Session
1. Explore the Dashboard
2. Try logging one entry
3. Look at the Regulation Loop
4. Visit Settings to adjust theme

### First Week
1. Log a few entries
2. Try the Regulation Loop when needed
3. Start your Operating Manual
4. Explore Guides

### First Month
1. Review your patterns
2. Do a Weekly Reflection
3. Update your Operating Manual
4. Create your first Routine

## You're in Control

- All data is yours
- Everything stays local
- You can export anytime
- You can delete anytime
- No pressure, no judgment

Welcome. Take your time. This is your space.

---

# 14. Design Philosophy Manual

## Trauma-Informed Design

### Core Principle
The app is designed to avoid retraumatisation and support safety at every level.

### Implementation
| Principle | Application |
|-----------|-------------|
| Predictability | No sudden changes or surprises |
| Control | User always has exit options |
| Transparency | Clear about what app does |
| Collaboration | User is expert on themselves |
| Safety | Grounding always available |

## ND-Friendly Structure

### Cognitive Considerations
- Reduced cognitive load
- Clear visual hierarchy
- Chunked information
- Progressive disclosure
- Consistent patterns

### Sensory Considerations
- Theme options for visual preference
- Motion can be disabled
- No sudden sounds
- Calm colour palettes
- Soft transitions

### Executive Function Support
- Clear starting points
- Step-by-step flows
- Saves automatically
- Forgiving interactions
- No time pressure

## Emotional Safety

### Built-In Safety
- Emergency support accessible everywhere
- Grounding tools always available
- No judgment in language
- No performance metrics
- No gamification pressure

### Consent Practices
- Features require opt-in
- Clear explanations before commitment
- Easy to reverse decisions
- Transparent about data use

## Predictability

### Why Predictability Matters
For neurodivergent users, predictability reduces:
- Cognitive load
- Anxiety
- Decision fatigue
- Sensory surprises

### How We Achieve It
- Consistent navigation placement
- Repeating interaction patterns
- Stable visual design
- No hidden features
- Clear labelling

## Modularity

### System Structure
Each feature is a self-contained module:
- Can be used independently
- Connects to others optionally
- Doesn't require understanding the whole system
- Fails gracefully

### Benefits
- Use only what you need
- Grow into features over time
- No overwhelming onboarding
- Natural discovery

## Stewardship Over Innovation

### Core Belief
**Stability is more valuable than novelty.**

### What This Means
- We don't add features for the sake of adding
- We preserve what works
- We document thoroughly
- We think long-term
- We respect user investment in learning the system

### Stewardship Practices
1. **Preserve emotional architecture**: Frozen at v100
2. **Additive only changes**: Never subtract or merge
3. **Test emotional impact**: Not just functional testing
4. **Document decisions**: Future maintainers need context
5. **Respect user trust**: Changes must not break expectations

### The v100 Promise
With v100, we made a commitment:
- The emotional architecture is complete
- The companion identity is stable
- The navigation is fixed
- Future versions are stewardship, not revolution

This is a place you can return to, unchanged, for as long as you need it.

---

# End of Documentation Suite

This documentation suite covers the complete Life Regulation Lab application as of v100. It is intended for users, supporters, and future maintainers of the system.

**Document Version**: 1.0  
**Ecosystem Version**: v100  
**Documentation Date**: February 2026

---

*This is a living document. Updates should follow governance guidelines: additive only, preserve emotional architecture, maintain user trust.*
