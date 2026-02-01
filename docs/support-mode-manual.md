# Support Mode Manual

## Overview

Support Mode is a protected feature layer that allows practitioners, coaches, and support persons to manage profiles for the people they support. It maintains complete separation between the support person's own data and the profiles of those they assist.

---

## Part 1: Purpose & Philosophy

### What Support Mode Is

Support Mode enables:

- **Profile-scoped storage**: Each supported person has isolated local storage
- **Coach/practitioner workflows**: Tools designed for support relationships
- **Observation without intrusion**: The support person can view patterns without overriding user autonomy
- **Collaborative regulation**: Shared understanding of strategies that work

### What Support Mode Is Not

Support Mode is not:

- A surveillance system
- A way to control another person's regulation
- A replacement for professional clinical care
- A data extraction mechanism

### Core Principles

1. **Consent First**: The supported person must consent to being supported
2. **Privacy Preserved**: All data remains local, even in Support Mode
3. **Autonomy Honoured**: The supported person's choices are respected
4. **Collaborative, Not Directive**: The support person suggests; they do not impose

---

## Part 2: Activation Flow

### Prerequisites

To access Support Mode, the user must:

1. Have a Practitioner-tier subscription
2. Explicitly enable Support Mode in Settings
3. Acknowledge the consent and ethical guidelines

### Activation Steps

1. Navigate to Settings
2. Scroll to the Support Mode section
3. Toggle "Enable Support Mode"
4. Read and accept the practitioner guidelines
5. Access "People I Support" from the sidebar footer

### Deactivation

To disable Support Mode:

1. Navigate to Settings
2. Toggle off "Enable Support Mode"
3. The sidebar link disappears immediately
4. All profile data remains locally stored but inaccessible

---

## Part 3: UI Behaviour

### Sidebar Integration

When Support Mode is active:

- A "People I Support" link appears in the sidebar footer
- This link is positioned beneath the Subscription section
- The link uses a Users icon for visual identification

### Dashboard Structure

The Support Dashboard (/practitioner route) contains:

1. **Profile List**: All supported people with quick-access cards
2. **Profile Creation**: Add new supported profiles
3. **Profile Selection**: Switch between profiles
4. **Session Tools**: Regulation support for the current profile
5. **Observation Views**: Patterns and insights for the current profile

### Profile Isolation

Each profile has completely isolated storage:

- Separate TRACE/RESET/CLEAR logs
- Separate Operating Manual content
- Separate settings and preferences
- No data crosses between profiles

---

## Part 4: Safety Principles

### Ethical Boundaries

Support Mode enforces these boundaries:

1. **No Remote Access**: The support person must be present
2. **No Data Export**: Profile data cannot be sent externally
3. **No Override**: The supported person's settings cannot be changed without their knowledge
4. **No History Deletion**: Logs cannot be erased by the support person

### Consent Mechanisms

- Initial consent acknowledgement required for activation
- Profile creation requires explicit intent
- No "silent" observation mode exists

### Safeguards

- Support Mode toggle is clearly visible in Settings
- The supported person can see when Support Mode is active
- All actions in Support Mode are reversible

---

## Part 5: User Experience Guidelines

### For Support Persons

1. **Start Collaboratively**: Create profiles together with the person you support
2. **Explain the Tool**: Walk through what the app does and doesn't do
3. **Respect Pacing**: Use the app at the supported person's capacity level
4. **Model Regulation**: Demonstrate the TRACE → RESET → CLEAR cycle
5. **Avoid Dependency**: Teach self-use alongside supported sessions

### For Supported Persons

1. **Your Data is Yours**: Nothing leaves your device
2. **You Control Access**: You can revoke Support Mode at any time
3. **Your Pace Matters**: The app adapts to your capacity
4. **Your Choices Count**: No strategy is imposed without your consent

### Session Structure

A typical support session might include:

1. **Check-In**: How is the person feeling? What capacity level?
2. **Review**: Look at recent patterns or logs together
3. **Explore**: Try a regulation strategy together
4. **Reflect**: What worked? What felt hard?
5. **Plan**: What might help between sessions?

---

## Part 6: Technical Reference

### Internal Code Names

For historical reasons, internal code uses "Practitioner" terminology:

- Hook: `usePractitionerMode`
- Route: `/practitioner`
- Component: `PractitionerDashboard.tsx`
- Flag: `isPractitionerMode`

### UI Display Names

User-facing text uses "Support" terminology:

- Sidebar: "People I Support"
- Toggle: "Support Mode"
- Dashboard title: "Support Dashboard"
- Feature references: "Support features"

### Protected Status

Support Mode is part of the v100 architecture freeze:

- Toggle logic is frozen
- Route structure is frozen
- UI terminology is locked
- Only bug fixes are permitted

---

## Part 7: Troubleshooting

### Support Mode Toggle Not Appearing

1. Confirm subscription tier is Practitioner
2. Check if running in production (test environments may behave differently)
3. Clear browser cache and reload

### Profile Data Not Loading

1. Ensure the correct profile is selected
2. Check localStorage for the profile key
3. Verify the profile wasn't created in a different browser

### Consent Gate Repeating

1. The consent acknowledgement is stored locally
2. Clearing browser data resets this
3. Simply re-acknowledge to proceed

---

## Appendix: Quick Reference

| Action | Location |
|--------|----------|
| Enable Support Mode | Settings → Support Mode Toggle |
| Access Dashboard | Sidebar → People I Support |
| Create Profile | Support Dashboard → Add Profile |
| Switch Profile | Support Dashboard → Profile Cards |
| Disable Support Mode | Settings → Support Mode Toggle (off) |
