# Life Regulation Lab – Operating Manual Companion

## Overview
A private, local-only companion tool designed for neurodivergent-friendly (ND) self-regulation. All data is stored in the browser using localStorage - no backend, no login, no authentication required.

## Current State
**Status:** Version 6 Complete - Customizable widget dashboard with plugin architecture
**Last Updated:** January 31, 2026
**App Version:** v6.0.0

## Version 6 New Features

### Custom Dashboard with Widgets
- Fully customizable dashboard at `/` (replaces fixed layout)
- Add, remove, and reorder widgets via simple controls
- Widget grid with responsive sizing (small/medium/large/full-width)
- Classic view still available at `/classic` route

### Widget System (Plugin Architecture)
- Widget registry pattern for extensibility
- New widgets can be added without modifying core code
- Built-in widgets:
  - State Forecast: daily prediction with weather-style icons
  - Body Factors: trackable sliders for sleep, food, hydration, etc.
  - Capacity Meter: visual capacity percentage
  - Quick Actions: TRACE/RESET/CLEAR shortcuts
  - Suggestions: pattern-based gentle suggestions
  - What Might Help: protocols and recent RESET actions
  - Recent Shutdowns: latest cycle entries
  - Experiments: active experiment stats
  - Weekly Trends: shutdown count and recovery times
  - Protocol Library: category counts and quick access

### Performance Improvements
- In-memory cache for localStorage reads
- Debounced localStorage writes (300ms)
- Optimized memo dependencies for pattern detection
- Lazy widget rendering in grid

### UI Polish (v6)
- Consistent widget card styling with subtle borders
- Mobile-first responsive grid layout
- Clean spacing with 4-column grid on desktop
- Widget controls appear on hover (non-intrusive)
- Smooth fade-in animations for widget loading

### Navigation Updates
- New "Dashboard" nav item for customizable view
- "Classic View" option for traditional layout
- Updated sidebar with LayoutGrid icon

## Version 5 New Features

### Pattern Memory System
- Local-only pattern analysis engine (pattern-memory.ts)
- Tracks recurring triggers with frequency and recovery times
- Monitors action effectiveness with success rates
- Identifies body factor correlations with shutdowns
- Results stored in localStorage for performance

### Adaptive Suggestions Engine
- Rules-based suggestions for Dashboard, TRACE, RESET contexts
- Priority-based styling (high=amber, medium=default, low=subtle)
- Dismissible suggestion cards limited to 3 per view
- Contextual suggestions based on current body factors and patterns

### Daily State Forecast
- Gentle risk prediction on Dashboard (green/yellow/orange/red)
- Contributing factors display with confidence scores
- ND-friendly language: "steady", "gentle pace", "take care", "protect energy"
- Weather-style icons for visual communication

### OM Auto-Update Helper (/om-update)
- Detects stable patterns from cycle data
- Suggests additions to Operating Manual sections:
  - Patterns: recurring triggers
  - Early Signs: body factor correlations
  - Working Rules: effective actions
  - Shutdown Profile: common states
- One-click accept to add insights to OM
- Expandable sections grouped by target

### Experiment Intelligence
- Stats summary: active, completed, success rate, abandoned counts
- Pattern-based experiment suggestions
- Dismissible suggestion cards for new experiment ideas
- Visual indicators for experiment status

### Enhanced UI/UX (v5)
- Subtle fade-in animations (respects reduced motion)
- Improved focus states for accessibility
- Smoother slider interactions
- Card hover lift effects
- Calm loading skeleton animations

## Version 4 New Features

### PWA Support (Installable App)
- Full Progressive Web App with manifest.json
- Service worker with cache-first strategy for offline use
- Installable on iOS/Android devices
- App icons in multiple sizes (192x192, 512x512)
- Standalone display mode

### Mobile-First Design
- Touch-friendly tap targets (44px minimum)
- Responsive layout with mobile breakpoints
- Safe area padding for notched devices
- Smooth scrolling with -webkit-overflow-scrolling
- Dynamic viewport height (dvh) support

### Enhanced Security
- Optional password lock (session-based)
- Password stored in localStorage, unlock state in sessionStorage
- Lock screen with simple password entry

### Stability & Error Handling
- ErrorBoundary wrapping entire app
- PageErrorBoundary for graceful page errors
- LoadingSpinner component for async states

### Contact & Support
- Contact page with email/website links
- Report issue functionality with message saving
- Version number displayed in Settings

### Accessibility Improvements
- Reduced motion support (@prefers-reduced-motion)
- High contrast theme option
- Touch-friendly slider controls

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
- Insights can be added from Weekly Review, Monthly Reflection, and Insight Generator
- Auto-saves to localStorage

### 3. TRACE → RESET → CLEAR Cycle Logging
A 3-step wizard for tracking dysregulation events:
- **TRACE**: Trigger, State, Early Signs, Body Factors, Tags
- **RESET**: Stabilising Action, What Helped, What Didn't, Recovery Duration
  - **Protocol Suggestions**: Suggests relevant protocols based on trigger, state, past success, and body-factor context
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
- Link protocols to cycle entries (tracks usage)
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

### 9. Monthly Reflection (NEW - v3)
- Auto-generated monthly summary
- Shutdown count, average recovery time
- Common triggers (top 5)
- Top RESET actions
- Key insights from cycles
- Experiment outcomes
- OM changes tracking
- "Send to OM" buttons for each section

### 10. Shutdown Calendar (NEW - v3)
- Full calendar view showing shutdown days
- Color-coded by severity (1, 2, 3+ shutdowns)
- Body-factor overlay toggle (shows capacity %)
- Click any day to view full cycle details
- Month navigation
- Monthly summary stats

### 11. Capacity Map (NEW - v3)
- Visual capacity dashboard showing:
  - Baseline capacity (7-day average)
  - Current capacity (today)
  - Available capacity (after load)
  - Active load indicator
  - Recovery status (Recovering, Stable, Rested)
- 14-day trend chart with shutdowns overlay
- Correlation insights section

### 12. Correlation Analysis (NEW - v3)
- Automatic pattern detection:
  - Sleep vs shutdowns correlation
  - Sensory load vs recovery time
  - Social load vs shutdown frequency
  - Hydration vs shutdown correlation
- Strength indicators (Strong, Moderate, Weak)
- Displayed in Capacity Map page

### 13. Insight Generator (NEW - v3)
- Central hub for all insights
- Collects from: CLEAR entries, experiments, weekly/monthly reviews
- Auto-generates review insights from current period stats
- Four filter tabs: All, Cycles, Experiments, Reviews
- Route insights to specific OM sections with one click
- Tracks pending vs processed insights
- Stable sourceId conventions: weekly-YYYY-Wxx-*, monthly-YYYY-MM-*

### 14. Protocol Suggestions (NEW - v3)
- During RESET step, suggests relevant protocols based on:
  - Past success (linked cycles)
  - Trigger/state matching
  - Body-factor context (high sensory → sensory protocols)
  - Category priority
- One-click "Use" to add to What Helped
- Tracks which protocols were used per cycle

### 15. Pattern Analysis
Enhanced with multiple visualizations:
- Shutdown frequency over last 14 days (area chart)
- Top triggers (horizontal bar chart)
- Internal states distribution (pie chart)
- Recovery time trends (line chart)
- Most effective RESET actions (bar chart)
- Body factor trends (multi-line chart)

### 16. Body Factor Tracker
- Daily logging of: sleep, food, hydration, sensory load, social load
- Integrates with Daily Dashboard (autosaves)
- Trends visible in Pattern Analysis
- Overlays on Shutdown Calendar

### 17. Settings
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
- date-fns for date handling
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
- `/` - Daily Dashboard (home) - with State Forecast and Suggestions (v5)
- `/manual` - Operating Manual
- `/cycle/new` - New Cycle Log (3-step form)
- `/timeline` - Shutdown Timeline
- `/experiments` - Experiment Tracker - with Intelligence features (v5)
- `/protocols` - Protocol Library
- `/history` - Cycle History
- `/weekly-review` - Weekly Review
- `/monthly-reflection` - Monthly Reflection (v3)
- `/calendar` - Shutdown Calendar (v3)
- `/capacity-map` - Capacity Map (v3)
- `/insight-generator` - Insight Generator (v3)
- `/om-update` - OM Auto-Update Helper (v5)
- `/insights` - Insight Inbox (legacy)
- `/analysis` - Pattern Analysis
- `/settings` - Settings
- `/contact` - Contact & Support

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
- **Main**: Daily Check-In, Operating Manual, Cycle Log, Timeline, Experiments, Protocols
- **Review & Analysis**: History, Weekly Review, Monthly Reflection, Insight Generator, Pattern Analysis
- **Visualizations**: Shutdown Calendar, Capacity Map
- **Footer**: Settings

## Data Hooks (use-data.ts)
- `useManual()` - Operating manual sections CRUD
- `useCycles()` - Cycle logs CRUD
- `useExperiments()` - Experiments CRUD
- `useBodyFactors()` - Body factor entries with getOrCreateTodayEntry
- `useProtocols()` - Protocol library with category filtering
- `useInsights()` - Insight tracking with source processing
- `useSettings()` - Theme and preferences
- `useWeeklyReview()` - Weekly stats aggregation
- `useMonthlyReview()` - Monthly stats aggregation (v3)
- `useCorrelationAnalysis()` - Pattern correlations (v3)
- `useCapacityMap()` - Capacity calculations (v3)
- `useProtocolSuggestions()` - Smart protocol recommendations (v3)

## Project Structure
```
client/src/
├── components/
│   ├── AppSidebar.tsx     # Shadcn sidebar with navigation
│   ├── CycleForm.tsx      # TRACE/RESET/CLEAR wizard with protocol suggestions
│   └── ui/                # Shadcn components
├── hooks/
│   ├── use-data.ts        # All data hooks including v3/v5 utilities
│   └── use-local-storage.ts
├── lib/
│   ├── pattern-memory.ts      # Pattern analysis engine (v5)
│   └── adaptive-suggestions.ts # Suggestions generator (v5)
├── pages/
│   ├── DailyDashboard.tsx
│   ├── Manual.tsx
│   ├── Timeline.tsx
│   ├── Experiments.tsx
│   ├── Protocols.tsx
│   ├── History.tsx
│   ├── WeeklyReview.tsx
│   ├── MonthlyReflection.tsx  (v3)
│   ├── ShutdownCalendar.tsx   (v3)
│   ├── CapacityMap.tsx        (v3)
│   ├── InsightGenerator.tsx   (v3)
│   ├── OMAutoUpdate.tsx       (v5)
│   ├── InsightInbox.tsx
│   ├── Analysis.tsx
│   └── Settings.tsx
└── App.tsx
```
