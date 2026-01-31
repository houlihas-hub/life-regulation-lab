# Life Regulation Lab – Operating Manual Companion

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation. All data is stored in the browser using localStorage - no backend, no login, no authentication required.

## Current State
**Status:** Fully functional MVP
**Last Updated:** January 31, 2026

## Core Features

### 1. Operating Manual Builder
- Pre-populated with 6 default sections: Patterns, Early Signs, Shutdown Profile, Aftermath Needs, Re-Entry Plan, Working Rules
- Add custom sections
- Edit/delete sections (custom sections only)
- Auto-saves to localStorage

### 2. TRACE → RESET → CLEAR Cycle Logging
A 3-step wizard for tracking dysregulation events:
- **TRACE**: Trigger, State, Early Signs, Body Factors, Tags
- **RESET**: Stabilising Action, What Helped, What Didn't, Recovery Duration
- **CLEAR**: Re-entry Conditions, Returned To, Key Insights

### 3. Experiment Tracker
- Create experiments with hypothesis, steps, duration
- Track status: active, completed, abandoned
- Record results and insights

### 4. History Page
- View all cycle logs
- Search by trigger, state, or tags
- Expandable entries

### 5. Pattern Analysis
- Bar chart: Top 5 triggers
- Pie chart: State distribution
- Summary stats: Total cycles, average frequency, unique states

### 6. Settings
- Light/Dark mode toggle
- Export all data (JSON)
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

## Routes
- `/` - Dashboard
- `/manual` - Operating Manual
- `/cycle/new` - New Cycle Log (3-step form)
- `/experiments` - Experiment Tracker
- `/history` - Cycle History
- `/analysis` - Pattern Analysis
- `/settings` - Settings

## Design Philosophy
- **ND-friendly**: Calm, predictable, low-clutter interface
- **High contrast**: Readable text with clear hierarchy
- **Large spacing**: Generous padding and margins
- **Minimal animations**: Subtle transitions that don't distract
- **Mobile responsive**: Works on all screen sizes

## Upgrade Capabilities (for future development)
- UI improvements (collapsible sidebar, more themes)
- Operating Manual enhancements (drag-drop reorder, templates, version history)
- Cycle upgrades (dropdowns for common triggers/states, timers, duplicate entries)
- More charts (heatmaps, weekly/monthly summaries, correlations)
- New pages (Daily dashboard, Weekly review, Capacity map, Shutdown calendar)
