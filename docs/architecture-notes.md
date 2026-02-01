# Architecture Notes

## Overview

The Life Regulation Lab is a client-side React application designed for privacy, accessibility, and long-term stability. All data remains local to the user's device, with no backend dependencies for core functionality.

---

## Part 1: System Architecture

### High-Level Structure

```
┌─────────────────────────────────────────────────────────┐
│                    User's Browser                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              React Application                   │   │
│  │                                                  │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │   │
│  │  │  Pages   │  │Components│  │    Hooks     │  │   │
│  │  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │   │
│  │       │             │               │          │   │
│  │       └─────────────┴───────────────┘          │   │
│  │                     │                          │   │
│  │            ┌────────▼────────┐                 │   │
│  │            │  localStorage   │                 │   │
│  │            │  (All User Data)│                 │   │
│  │            └─────────────────┘                 │   │
│  │                                                  │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 with TypeScript |
| Routing | Wouter (lightweight router) |
| Styling | TailwindCSS with custom theme |
| Animation | Framer Motion |
| Charts | Recharts |
| Date Handling | date-fns |
| State | React hooks + localStorage |

---

## Part 2: Module Structure

### Directory Layout

```
client/src/
├── components/          # Reusable UI components
│   ├── ui/             # Base shadcn components
│   └── [feature]/      # Feature-specific components
├── hooks/              # Custom React hooks
│   └── use-data.ts     # Primary data/state hooks
├── pages/              # Route-level components
├── lib/                # Utility functions
└── assets/             # Static assets
```

### Core Modules

#### Data Layer (`use-data.ts`)

The primary data hook file contains:

- **Type Definitions**: All interfaces for app data
- **Storage Hooks**: localStorage-backed state
- **Feature Hooks**: v56-v100 enhancement layers
- **Utility Functions**: Test environment detection, developer mode

#### Page Components

| Page | Route | Purpose |
|------|-------|---------|
| Dashboard | `/` | Main entry, overview |
| OperatingManual | `/operating-manual` | User's personal manual |
| TrackerLogs | `/tracker` | TRACE/RESET/CLEAR logging |
| GuidesLibrary | `/guides` | Protocol and guide library |
| EmergencyScreen | `/emergency` | Low-stimulus support |
| Settings | `/settings` | App configuration |

---

## Part 3: Navigation Logic

### Routing Structure

```typescript
// App.tsx structure
<Router>
  <Route path="/" component={Dashboard} />
  <Route path="/operating-manual" component={OperatingManual} />
  <Route path="/tracker" component={TrackerLogs} />
  <Route path="/guides" component={GuidesLibrary} />
  <Route path="/emergency" component={EmergencyScreen} />
  <Route path="/settings" component={Settings} />
  <Route path="/practitioner" component={PractitionerDashboard} />
  {/* ... additional routes */}
</Router>
```

### Sidebar Navigation

The sidebar uses the shadcn Sidebar component with:

- **Main Navigation**: Core app sections
- **Feature Groups**: Contextual groupings
- **Footer Links**: Subscription, Support Mode access
- **Collapsible Behaviour**: Mobile-responsive

### Protected Routes

Some routes require conditions:

| Route | Condition |
|-------|-----------|
| `/practitioner` | Support Mode enabled |
| Premium features | Subscription tier check |
| Developer tools | Developer Mode active |

---

## Part 4: State Management

### localStorage Strategy

All persistent state uses the `useLocalStorage` hook pattern:

```typescript
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  });

  const setValue = (value: T) => {
    setStoredValue(value);
    localStorage.setItem(key, JSON.stringify(value));
  };

  return [storedValue, setValue] as const;
}
```

### Key Storage Patterns

| Pattern | Example Key | Data Type |
|---------|-------------|-----------|
| Single value | `theme` | `string` |
| Object | `user-preferences` | `object` |
| Array | `trace-logs` | `array` |
| Feature settings | `v56-settings` | `object` |

### Profile-Scoped Storage

Support Mode uses prefixed keys for profile isolation:

```
profile-{profileId}-trace-logs
profile-{profileId}-preferences
profile-{profileId}-operating-manual
```

---

## Part 5: Data Flow

### Read Flow

```
Component Mount
     │
     ▼
useHook() called
     │
     ▼
Read from localStorage
     │
     ▼
Parse JSON → State
     │
     ▼
Render with data
```

### Write Flow

```
User Action (button, form, etc.)
     │
     ▼
Event Handler
     │
     ▼
State Update via setter
     │
     ▼
localStorage.setItem()
     │
     ▼
Re-render with new data
```

### No Network Dependencies

The app functions completely offline after initial load:

- No API calls for core features
- No WebSocket connections
- No analytics or tracking requests
- No CDN dependencies post-load

---

## Part 6: ND-Friendly Design Principles

### Cognitive Load Reduction

1. **Minimal Choices**: Limit options presented at once
2. **Clear Hierarchy**: Visual structure guides attention
3. **Predictable Layouts**: Consistency across screens
4. **Obvious Actions**: Buttons clearly indicate purpose

### Sensory Considerations

1. **Calm Colour Palette**: Muted, non-aggressive colours
2. **Reduced Motion**: Respect `prefers-reduced-motion`
3. **Ample White Space**: Visual breathing room
4. **Readable Typography**: Clear, well-spaced text

### Interaction Patterns

1. **No Time Pressure**: No countdowns or urgent prompts
2. **Reversible Actions**: Easy undo/cancel
3. **State Persistence**: Never lose work unexpectedly
4. **Graceful Errors**: Non-alarming error messages

---

## Part 7: Theme System

### CSS Variables

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  /* ... */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... */
}
```

### Theme Modes

| Mode | Description |
|------|-------------|
| Calm Light | Default light theme, soft colours |
| Dark Mode | Reduced brightness, comfortable contrast |
| High Contrast | Increased visibility for accessibility |

### Motion System

```typescript
const motionSettings = {
  standard: { duration: 0.2 },
  slow: { duration: 0.4 },
  reduced: { duration: 0 } // When prefers-reduced-motion
};
```

---

## Part 8: Enhancement Layers (v56-v100)

### Layer Architecture

Each enhancement layer follows this pattern:

```typescript
// Settings interface
interface V[XX]Settings {
  enable[Feature]: boolean;
  // feature-specific settings
}

// Default settings
const defaultV[XX]Settings: V[XX]Settings = {
  enable[Feature]: false,
  // defaults
};

// Hook
export function use[Feature]() {
  const [settings, setSettings] = useLocalStorage<V[XX]Settings>(
    'v[XX]-settings',
    defaultV[XX]Settings
  );
  
  // Feature logic
  
  return {
    settings,
    updateSettings,
    // feature methods
  };
}
```

### Layer Categories

| Range | Focus |
|-------|-------|
| v56-v60 | Sensory, Growth, Guidance, Wisdom, Resilience |
| v66-v70 | Identity, Transitions, Renewal, Integration |
| v71-v75 | Meaning, Possibility, Grounding, Continuity |
| v76-v80 | Existential, Edges, Restoration, Spaciousness |
| v81-v85 | Wholeness, Elegance, Harmony, Flow |
| v86-v90 | Refinement, Narrative, Adaptive, Resonance |
| v91-v95 | Decade-Scale, Evolving, Stillness, Maturity |
| v96-v100 | Mastery, Stability, Identity, Integration, Ecosystem |

---

## Part 9: Error Handling

### Boundary Components

```typescript
<ErrorBoundary fallback={<FallbackUI />}>
  <FeatureComponent />
</ErrorBoundary>
```

### Graceful Degradation

- Features fail silently when possible
- Fallback UI maintains app usability
- Error messages are calm and actionable
- No data loss on errors

### Recovery Patterns

1. **Auto-retry**: For transient issues
2. **Cache fallback**: Use last-known-good state
3. **Safe defaults**: Reset to functional baseline
4. **User notification**: Non-alarming alert with options

---

## Appendix: Key Files Reference

| File | Purpose |
|------|---------|
| `use-data.ts` | All data hooks, types, and utilities |
| `App.tsx` | Router and layout setup |
| `AppSidebar.tsx` | Navigation sidebar |
| `index.css` | Theme variables and base styles |
| `tailwind.config.ts` | Tailwind customisation |
