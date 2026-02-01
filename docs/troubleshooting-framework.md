# Troubleshooting Framework

## Overview

This document provides systematic approaches to diagnosing and resolving issues in the Life Regulation Lab. It covers UI audits, platform-specific considerations, fallback mechanisms, and validation procedures.

---

## Part 1: UI Audits

### Visual Consistency Audit

#### Checklist

- [ ] All text is readable (sufficient contrast)
- [ ] Interactive elements have visible focus states
- [ ] Spacing is consistent across sections
- [ ] Icons align with their labels
- [ ] Cards and containers have uniform styling
- [ ] Buttons are appropriately sized for touch
- [ ] No text is cut off or overflowing

#### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Text clipping | Fixed width containers | Use `truncate` or flexible width |
| Inconsistent spacing | Mixed spacing values | Standardise to design tokens |
| Poor contrast | Theme variable mismatch | Check CSS variable definitions |
| Misaligned elements | Flex/grid misconfiguration | Review parent container layout |

### Accessibility Audit

#### Checklist

- [ ] All images have alt text
- [ ] Form inputs have labels
- [ ] Interactive elements are keyboard-accessible
- [ ] Focus order is logical
- [ ] Colour is not the only indicator of state
- [ ] Motion respects `prefers-reduced-motion`
- [ ] Touch targets are at least 44x44px

#### Testing Tools

1. **Browser DevTools**: Accessibility panel
2. **Keyboard Navigation**: Tab through the app
3. **Screen Reader**: Test with VoiceOver/NVDA
4. **Colour Blindness Simulator**: Chrome extension

### Performance Audit

#### Metrics to Check

- Initial load time < 3s
- Time to interactive < 5s
- No layout shifts after load
- Smooth animations (60fps)
- localStorage operations < 100ms

#### Common Bottlenecks

| Bottleneck | Detection | Resolution |
|------------|-----------|------------|
| Large component re-renders | React DevTools | Memoisation |
| localStorage blocking | Performance timing | Debounced writes |
| Heavy animations | Frame rate monitor | Reduced motion path |
| Unoptimised images | Network tab | Compression, lazy loading |

---

## Part 2: Platform Considerations

### Browser Compatibility

#### Supported Browsers

| Browser | Minimum Version | Notes |
|---------|-----------------|-------|
| Chrome | 90+ | Primary target |
| Firefox | 88+ | Full support |
| Safari | 14+ | iOS/macOS |
| Edge | 90+ | Chromium-based |

#### Known Platform Differences

**Safari/iOS**:
- localStorage may be limited in private mode
- CSS `backdrop-filter` requires `-webkit-` prefix
- Date input behaviour differs from Chrome

**Firefox**:
- Scrollbar styling is limited
- Some CSS features need vendor prefixes

**Mobile Browsers**:
- Virtual keyboard affects viewport
- Touch events differ from mouse events
- 300ms tap delay on older devices

### PWA Considerations

#### Offline Functionality

The app should work fully offline after initial load:

1. **Check service worker**: Is it registered?
2. **Cache status**: Are assets cached?
3. **Storage availability**: Is localStorage accessible?

#### Installation Issues

| Issue | Check | Resolution |
|-------|-------|------------|
| Install prompt not appearing | HTTPS, manifest, service worker | Verify all PWA requirements |
| App not updating | Cache invalidation | Version service worker |
| Offline not working | Asset caching | Review cache strategy |

---

## Part 3: Fallback Mechanisms

### Fallback Drawer Logic

The app implements graceful degradation for complex features:

```
Feature Request
     │
     ▼
Try Primary Path
     │
     ├── Success → Display Feature
     │
     └── Failure → Fallback Path
                        │
                        ├── Secondary Display → Show Simplified Version
                        │
                        └── Failure → Error State with Recovery Options
```

### Fallback Hierarchy

1. **Full Feature**: Complete functionality
2. **Reduced Feature**: Core functionality, simplified UI
3. **Static Fallback**: Read-only or placeholder content
4. **Error Message**: Clear explanation with action options

### Implementation Pattern

```typescript
function FeatureComponent() {
  const { data, error, isLoading } = useFeatureData();
  
  if (isLoading) return <SkeletonLoader />;
  if (error) return <ErrorFallback error={error} />;
  if (!data) return <EmptyState />;
  
  return <FullFeature data={data} />;
}
```

### Error Recovery Options

- **Retry**: Attempt the operation again
- **Refresh**: Reload the page/section
- **Reset**: Clear relevant localStorage and restart
- **Report**: Optional feedback mechanism

---

## Part 4: State & Data Issues

### localStorage Diagnostics

#### Inspection Commands

```javascript
// View all app keys
Object.keys(localStorage).filter(k => k.includes('life-') || k.includes('trace-'));

// View specific key
JSON.parse(localStorage.getItem('key-name'));

// Check storage usage
navigator.storage.estimate().then(console.log);
```

#### Common Issues

| Issue | Symptom | Resolution |
|-------|---------|------------|
| Data not persisting | Changes lost on reload | Check localStorage availability |
| Corrupted data | App crashes or shows wrong data | Clear specific key, restart |
| Storage full | New data not saving | Clear old data, implement cleanup |
| Cross-profile leak | Wrong data showing | Check profile key prefixes |

### Data Migration

When storage schema changes:

1. Detect old schema version
2. Transform data to new format
3. Save with new version marker
4. Verify migration success

```typescript
function migrateData() {
  const version = localStorage.getItem('schema-version');
  if (version === '1') {
    // Transform v1 → v2
    const oldData = JSON.parse(localStorage.getItem('data'));
    const newData = transformV1toV2(oldData);
    localStorage.setItem('data', JSON.stringify(newData));
    localStorage.setItem('schema-version', '2');
  }
}
```

---

## Part 5: Feature-Specific Troubleshooting

### TRACE/RESET/CLEAR Cycle

| Issue | Check | Resolution |
|-------|-------|------------|
| Logs not saving | Storage quota | Clear old logs |
| Missing entries | Incomplete form submission | Validate before save |
| Wrong timestamps | Timezone handling | Use UTC internally |
| Slow loading | Large log array | Implement pagination |

### Support Mode

| Issue | Check | Resolution |
|-------|-------|------------|
| Toggle not appearing | Subscription tier | Verify practitioner subscription |
| Profiles not switching | Profile key | Check localStorage keys |
| Data crossing profiles | Key prefixes | Audit profile isolation |
| Consent gate repeating | Stored acknowledgement | Check consent key |

### Emergency Screen

| Issue | Check | Resolution |
|-------|-------|------------|
| Not loading quickly | Dependencies | Minimise imports |
| Animations too intense | Motion settings | Check reduced motion |
| Exit not working | Navigation state | Verify router state |
| Grounding tools broken | Feature hooks | Test in isolation |

---

## Part 6: Validation Steps

### Pre-Release Validation

#### Functional Testing

1. **Core Flow**: Complete a TRACE → RESET → CLEAR cycle
2. **Navigation**: Visit every page, verify sidebar
3. **Settings**: Change and save all settings
4. **Theme**: Toggle between all themes
5. **Emergency**: Access and exit emergency screen

#### Data Integrity Testing

1. Create data in multiple features
2. Refresh the page
3. Verify all data persisted
4. Test across multiple sessions

#### Cross-Browser Testing

1. Test in Chrome, Firefox, Safari
2. Test on mobile (iOS Safari, Chrome Android)
3. Test in private/incognito mode
4. Test with slow network simulation

### Post-Update Validation

1. **Regression Check**: Core features still work
2. **Migration Check**: Old data still accessible
3. **Performance Check**: No new slowdowns
4. **Visual Check**: No unexpected UI changes

---

## Part 7: Debug Tools

### Browser DevTools Usage

#### Elements Panel
- Inspect DOM structure
- Check applied styles
- Modify CSS in real-time

#### Console Panel
- View errors and warnings
- Test JavaScript commands
- Use `debugLog` from Developer Mode

#### Network Panel
- Verify no unexpected requests
- Check asset loading
- Monitor performance

#### Application Panel
- Inspect localStorage
- View service worker status
- Check PWA manifest

### Developer Mode Tools

When Developer Mode is active:

```typescript
const { debugLog, isActive } = useDeveloperMode();

// Conditional logging
debugLog('Component state', componentState);

// Conditional UI
{isActive && <StateInspector />}
```

---

## Appendix: Quick Reference

### Reset Procedures

| Level | Action | Effect |
|-------|--------|--------|
| Soft Reset | Refresh page | Clears React state |
| Feature Reset | Clear feature key | Resets one feature |
| Full Reset | Clear all localStorage | Resets entire app |
| Hard Reset | Clear storage + cache | Complete clean start |

### Support Escalation

If standard troubleshooting fails:

1. Document the issue (screenshots, console logs)
2. Note reproduction steps
3. Check browser/device details
4. Record localStorage state (sanitised)
