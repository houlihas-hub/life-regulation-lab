# Life Regulation Lab – Operating Manual Companion

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation. All data is stored in the browser using localStorage - no backend, no login, no authentication required.

## Current State
**Status:** Feature-complete with major upgrades
**Last Updated:** January 31, 2026

## Core Features

### 1. Daily Dashboard (Home)
- Today's date display
- Quick-log buttons for TRACE, RESET, CLEAR
- Body-factor sliders (sleep, food, hydration, sensory load, social load)
- Real-time capacity estimate indicator (percentage)
- "What Might Help Right Now" panel with quick protocols and recent RESET actions
- All inputs autosave automatically

### 2. Operating Manual Builder
- Pre-populated with 6 default sections: Patterns, Early Signs, Shutdown Profile, Aftermath Needs, Re-Entry Plan, Working Rules
- Add custom sections
- Edit/delete sections (custom sections only)
- Insights can be added from Weekly Review and Insight Inbox
- Auto-saves to localStorage

### 3. TRACE → RESET → CLEAR Cycle Logging
A 3-step wizard for tracking dysregulation events:
- **TRACE**: Trigger, State, Early Signs, Body Factors, Tags
- **RESET**: Stabilising Action, What Helped, What Didn't, Recovery Duration
- **CLEAR**: Re-entry Conditions, Returned To, Key Insights

### 4. Shutdown Timeline
- Visual timeline of all TRACE → RESET → CLEAR cycles
- Color-coded severity indicators (high/moderate/low impact)
- Shows trigger, state, recovery duration, and tags
- Click entries to open full detail modal

### 5. Experiment Tracker
- Create experiments with hypothesis, steps, duration
- Track status: active, completed, abandoned
- Record results and insights
- Completed experiments show in Weekly Review

### 6. Protocol Library
- Store and organize RESET actions
- Store grounding steps
- Store sensory strategies
- Store "If X then Y" rules
- Tag protocols for easy filtering
- Link protocols to cycle entries
- Tabs for category filtering

### 7. History Page
- View all cycle logs
- Search by trigger, state, or tags
- Expandable entries

### 8. Weekly Review
- Auto-generated weekly summary
- Number of cycles this week
- Most common triggers (top 3)
- Most common states (top 3)
- Average recovery time
- Most used RESET actions
- Insights extracted from CLEAR entries
- Completed experiments
- "Add to OM" button for each insight

### 9. Insight Inbox
- Collects insights from cycle logs and experiments
- Shows pending and processed insights
- Sort insights into Operating Manual sections
- Tracks which insights have been added to the Manual

### 10. Pattern Analysis
Enhanced with multiple visualizations:
- Shutdown frequency over last 14 days (area chart)
- Top triggers (horizontal bar chart)
- Internal states distribution (pie chart)
- Recovery time trends (line chart)
- Most effective RESET actions (bar chart)
- Body factor trends (multi-line chart)

### 11. Body Factor Tracker
- Daily logging of: sleep, food, hydration, sensory load, social load
- Integrates with Daily Dashboard
- Trends visible in Pattern Analysis

### 12. Settings
- Three theme options: Calm Light, Dark Mode, High Contrast
- Export all data (JSON)
- Import data from backup
- Reset all data (with confirmation)

## Tech Stack
- React + TypeScript
- Wouter for routing
- TailwindCSS for styling
- Recharts for data visualization
- Framer Motion for animations
- localStorage for all data persistence

## Data Storage
All data stored in localStorage with these keys:
- `life-lab-manual` - Operating manual sections
- `life-lab-cycles` - TRACE/RESET/CLEAR cycle logs
- `life-lab-experiments` - Experiments
- `life-lab-body-factors` - Body factor daily entries
- `life-lab-protocols` - Protocol library
- `life-lab-insights` - Insight inbox entries
- `life-lab-theme` - Theme preference
- `life-lab-sidebar-collapsed` - Sidebar state

## Routes
- `/` - Daily Dashboard (home)
- `/manual` - Operating Manual
- `/cycle/new` - New Cycle Log (3-step form)
- `/timeline` - Shutdown Timeline
- `/experiments` - Experiment Tracker
- `/protocols` - Protocol Library
- `/history` - Cycle History
- `/weekly-review` - Weekly Review
- `/insights` - Insight Inbox
- `/analysis` - Pattern Analysis
- `/settings` - Settings

## Design Philosophy
- **ND-friendly**: Calm, predictable, low-clutter interface
- **Three theme options**: Light (calm), Dark, High Contrast
- **High contrast**: Readable text with clear hierarchy
- **Large spacing**: Generous padding and margins
- **Minimal animations**: Subtle transitions that don't distract
- **Collapsible sidebar**: Maximize space when needed
- **Mobile responsive**: Works on all screen sizes

## Sidebar Navigation
Collapsible sidebar with icons and labels:
- Daily Check-In, Operating Manual, Cycle Log
- Timeline, Experiments, Protocols
- History, Weekly Review, Insight Inbox
- Pattern Analysis, Settings

## Project Structure
```
client/src/
├── components/
│   ├── Sidebar.tsx         # Main sidebar + mobile nav
│   ├── CycleForm.tsx       # TRACE/RESET/CLEAR wizard
│   └── ui/                 # Shadcn components
├── hooks/
│   ├── use-data.ts         # All data hooks (manual, cycles, experiments, body factors, protocols, insights, settings, weekly review)
│   └── use-local-storage.ts
├── pages/
│   ├── DailyDashboard.tsx
│   ├── Manual.tsx
│   ├── Timeline.tsx
│   ├── Experiments.tsx
│   ├── Protocols.tsx
│   ├── History.tsx
│   ├── WeeklyReview.tsx
│   ├── InsightInbox.tsx
│   ├── Analysis.tsx
│   └── Settings.tsx
└── App.tsx
```
