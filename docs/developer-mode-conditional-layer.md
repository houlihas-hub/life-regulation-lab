# Developer Mode Conditional Layer

## Overview

Developer Mode is a conditional behaviour layer that activates debugging and visibility features exclusively for authorised developers in non-production environments. It provides tools for testing and validation without affecting subscription logic, access control, or user experience.

---

## Part 1: Purpose

### What Developer Mode Provides

- **Debug Logging**: Timestamped console output for state tracking
- **Visibility Flags**: Conditional rendering of developer-only UI
- **State Inspection**: Easy access to internal state values
- **Testing Support**: Simplified validation of features during development

### What Developer Mode Does NOT Provide

- Subscription bypass or override
- Access to restricted content
- Feature unlocking
- Any functionality affecting non-developer users

---

## Part 2: Activation Requirements

Developer Mode activates only when **both** conditions are true:

### Condition 1: Test Environment

The system must detect a non-production environment:

| Environment | Detected As Test |
|-------------|------------------|
| `*.replit.dev` | Yes |
| `*.replit.app` | Yes |
| `localhost` | Yes |
| `127.0.0.1` | Yes |
| Vite DEV mode | Yes |
| Production domain | No |

### Condition 2: Developer Identifier

The current user must match the authorised developer identifier:

```
Developer ID: developer@liferegulationlab.local
Storage Key: life-lab-developer-id
```

Both conditions must be true. If either is false, Developer Mode remains inactive.

---

## Part 3: Activation Process

### Enabling Developer Mode

**Method 1: Browser Console**

```javascript
localStorage.setItem('life-lab-developer-id', 'developer@liferegulationlab.local');
```

**Method 2: Using the Hook**

```typescript
const { enableDeveloperMode } = useDeveloperMode();
enableDeveloperMode('developer@liferegulationlab.local');
```

### Disabling Developer Mode

**Method 1: Browser Console**

```javascript
localStorage.removeItem('life-lab-developer-id');
```

**Method 2: Using the Hook**

```typescript
const { disableDeveloperMode } = useDeveloperMode();
disableDeveloperMode();
```

### Automatic Deactivation

Developer Mode automatically deactivates when:

- The app runs in production (any non-test domain)
- The localStorage identifier is removed
- The identifier doesn't match the authorised value

---

## Part 4: API Reference

### useDeveloperMode Hook

```typescript
import { useDeveloperMode } from '@/hooks/use-data';

function MyComponent() {
  const {
    isActive,
    isTestEnvironment,
    isDeveloperUser,
    debugLog,
    enableDeveloperMode,
    disableDeveloperMode,
  } = useDeveloperMode();
}
```

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `isActive` | `boolean` | True only when both conditions are met |
| `isTestEnvironment` | `boolean` | True when running in test/preview environment |
| `isDeveloperUser` | `boolean` | True when localStorage matches developer ID |

### Methods

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `debugLog` | `label: string, data?: unknown` | `void` | Logs to console only when active |
| `enableDeveloperMode` | `identifier: string` | `boolean` | Sets developer ID; returns success |
| `disableDeveloperMode` | none | `void` | Removes developer ID |

---

## Part 5: Usage Patterns

### Debug Logging

```typescript
const { debugLog } = useDeveloperMode();

// Only outputs when Developer Mode is active
debugLog('Component mounted');
debugLog('State updated', { someState });
debugLog('API response', response);
```

Output format:
```
[DEV 14:32:15] Component mounted
[DEV 14:32:15] State updated { someState: 'value' }
```

### Conditional UI

```typescript
const { isActive } = useDeveloperMode();

return (
  <div>
    <MainContent />
    {isActive && <DebugPanel />}
  </div>
);
```

### State Inspection

```typescript
const { isActive, debugLog } = useDeveloperMode();
const someHook = useSomeFeature();

useEffect(() => {
  debugLog('Feature state', someHook);
}, [someHook]);
```

---

## Part 6: Safety Guarantees

### Subscription Logic Isolation

Developer Mode is completely separate from subscription logic:

- `useSubscription` hook is unaffected
- `canAccess` checks remain unchanged
- PaywallGate components function normally
- Feature tiers are enforced as designed

### No Access Control Bypass

Developer Mode cannot:

- Unlock restricted features
- Grant access to premium content
- Override capacity-based gating
- Bypass authentication (if any)

### Production Safety

In production environments:

- `isTestEnvironment` returns `false`
- `enableDeveloperMode` fails silently with warning
- `isActive` is always `false`
- No developer UI renders

### User Isolation

For non-developer users:

- `isDeveloperUser` returns `false`
- All developer features remain hidden
- No console output from `debugLog`
- No performance impact

---

## Part 7: Configuration

### Changing Developer Identifier

To change the authorised developer identifier, edit `use-data.ts`:

```typescript
// Developer identifier - set your email or unique ID here
const DEVELOPER_IDENTIFIER = 'your-new-identifier@example.com';
```

### Adding Test Environments

To add additional test environment patterns, edit the `isTestEnvironment` function:

```typescript
function isTestEnvironment(): boolean {
  const hostname = window.location.hostname;
  return (
    hostname.includes('.replit.dev') ||
    hostname.includes('.replit.app') ||
    hostname.includes('localhost') ||
    hostname.includes('127.0.0.1') ||
    hostname.includes('your-staging-domain.com') ||  // Added
    import.meta.env.DEV === true
  );
}
```

---

## Part 8: Troubleshooting

### Developer Mode Not Activating

1. **Check environment**: Ensure you're in a test environment
   ```javascript
   console.log(window.location.hostname);
   ```

2. **Check identifier**: Verify the localStorage value
   ```javascript
   console.log(localStorage.getItem('life-lab-developer-id'));
   ```

3. **Check match**: Ensure exact string match with DEVELOPER_IDENTIFIER

### Debug Logs Not Appearing

1. **Check isActive**: Verify the hook returns `isActive: true`
2. **Check console filters**: Ensure "log" level is enabled in browser DevTools
3. **Check component render**: Ensure the component calling `debugLog` is mounted

### Unexpected Production Activation

This should not be possible due to the dual-condition requirement. If observed:

1. Check for incorrect hostname detection
2. Verify `import.meta.env.DEV` is `false` in production build
3. Clear all localStorage and rebuild

---

## Appendix: Quick Reference

| Task | Action |
|------|--------|
| Enable Developer Mode | Set localStorage key to developer identifier |
| Disable Developer Mode | Remove localStorage key |
| Check if active | `useDeveloperMode().isActive` |
| Log debug info | `debugLog('label', data)` |
| Show debug UI | `{isActive && <DebugUI />}` |
