# ND-Friendly Design Principles

## Overview

The Life Regulation Lab is designed specifically for neurodivergent users. This document outlines the design principles that make the app accessible, usable, and comfortable for ND individuals.

---

## Part 1: Literal Communication

### Why Literal Matters

Neurodivergent individuals often:

- Process language literally
- Miss implied meaning or subtext
- Struggle with vague instructions
- Prefer explicit over implicit

### Literal Communication Principles

1. **Say what you mean**: No euphemisms or indirect language
2. **Mean what you say**: Consistency between words and actions
3. **Explain acronyms**: Don't assume shared knowledge
4. **Define terms**: When using specific language, explain it
5. **Avoid idioms**: "Break a leg" is confusing; "Good luck" is clear

### Examples

| Non-Literal | Literal Alternative |
|-------------|-------------------|
| "Take a moment" | "Pause for 10 seconds if you'd like" |
| "Check in with yourself" | "Notice how your body feels right now" |
| "You might want to consider" | "Option: You can try this" |
| "Feel free to" | "You can" |
| "Don't hesitate to" | "You can" |

### Instructions

Good instructions are:

- **Sequential**: First, second, third
- **Observable**: Based on what user can see/do
- **Complete**: No assumed knowledge
- **Reversible**: How to undo explained

Example:
> "To save your entry:
> 1. Tap the 'Save' button (blue, bottom right)
> 2. You'll see a confirmation message
> 3. To undo, tap 'Edit' within 30 seconds"

---

## Part 2: Low-Cognitive-Load Patterns

### Why Load Matters

Neurodivergent individuals often:

- Have limited working memory capacity
- Process information differently
- Experience cognitive fatigue faster
- Need explicit structure and organisation

### Load Reduction Strategies

#### Visual Hierarchy

- Clear headings and sections
- One primary action per screen
- Consistent layout patterns
- Ample white space

#### Information Chunking

- Group related items together
- Limit choices per decision point
- Progressive disclosure of complexity
- Summaries before details

#### Navigation Simplicity

- Clear current location indicator
- Obvious way back/home
- Consistent navigation patterns
- No dead ends

#### Reduced Decision Fatigue

- Smart defaults
- Pre-filled options where sensible
- "Most common" suggestions
- Skip/later options for non-essential

### Cognitive Load Indicators

| Element | Load Level |
|---------|------------|
| Single action | Low |
| 2-3 choices | Low-Medium |
| 4-6 choices | Medium |
| 7+ choices | High (avoid) |
| Multi-step process | Medium-High |
| Open-ended prompt | Medium-High |

### Load Adaptation

The app adapts to capacity:

| Capacity Level | Load Management |
|----------------|-----------------|
| Low | Essential only, minimal choices |
| Medium | Core features, standard options |
| High | Full features, expansion available |

---

## Part 3: Trauma-Informed Structure

### Why Trauma-Awareness Matters

Many neurodivergent individuals have experienced:

- Chronic invalidation
- Punishment-based systems
- Unpredictable environments
- Loss of control

### Trauma-Informed Principles

1. **Safety**: Emotional and sensory safety always
2. **Trustworthiness**: Consistent, predictable behaviour
3. **Choice**: User control over all decisions
4. **Collaboration**: Working with, not doing to
5. **Empowerment**: Building capacity, not dependency

### Implementation

#### Predictability

- No surprise changes to interface
- Warnings before significant actions
- Consistent screen transitions
- Reliable feature behaviour

#### Control

- User controls all settings
- No forced features
- Always an exit
- Undo available

#### Non-Punishment

- No "streak broken" messages
- No guilt for missed days
- No comparison to others
- No "should have" language

#### Validation

- User experience is accepted
- No "at least" or "but" statements
- Feelings acknowledged, not fixed
- Choices respected, not questioned

### Avoiding Triggers

| Trigger Pattern | Alternative |
|-----------------|-------------|
| Sudden popups | Gentle slide-ins or no interruption |
| Red alerts | Calm, muted notifications |
| Urgent language | Patient, spacious language |
| Performance metrics | Pattern observations |
| Time pressure | Open-ended timeframes |

---

## Part 4: Operational Clarity

### Why Clarity Matters

Neurodivergent individuals often:

- Need to understand how things work
- Struggle with "intuitive" design
- Benefit from explicit mental models
- Want to know what will happen

### Clarity Principles

1. **Visible System State**: Always show current status
2. **Transparent Actions**: Explain what buttons do
3. **Feedback**: Confirm actions completed
4. **Recoverability**: Show how to fix mistakes
5. **Documentation**: Provide accessible help

### State Visibility

Users should always know:

- Where they are in the app
- What their current settings are
- Whether actions succeeded
- What data is saved

### Action Transparency

Every interactive element should:

- Look interactive (not hidden controls)
- Indicate what it does
- Show its current state
- Provide feedback when activated

### Error Handling

Errors should:

- Be explained in plain language
- Not blame the user
- Suggest specific recovery steps
- Not create alarm

Example:
> "That didn't save. Your entry is still here. Tap 'Try Again' or 'Save Later' to continue."

---

## Part 5: Sensory Considerations

### Visual Comfort

- Calm colour palette
- No flashing or strobing
- Adjustable contrast
- Adequate text size
- Minimal visual noise

### Motion Comfort

- Respect `prefers-reduced-motion`
- Subtle animations only
- No required animations
- Manual motion toggle

### Auditory Considerations

- No audio required
- No unexpected sounds
- Sound always optional
- Visual alternatives for all audio

### Touch/Motor Considerations

- Large touch targets (44x44px minimum)
- Adequate spacing between targets
- No time-limited interactions
- No complex gestures required

### Sensory Adaptation

| Sensitivity Level | Adaptation |
|-------------------|------------|
| Low | Standard interface |
| Medium | Reduced animation, muted colours |
| High | Minimal mode, maximum simplicity |

---

## Part 6: Executive Function Support

### Why EF Support Matters

Neurodivergent individuals often struggle with:

- Task initiation
- Working memory
- Time perception
- Sequencing
- Transition between activities

### EF Support Strategies

#### Task Initiation

- Clear entry points
- No barrier to starting
- First step obvious
- Low commitment options

#### Working Memory

- Show relevant context on-screen
- Don't require remembering across screens
- Provide reference information
- Auto-save frequently

#### Time Support

- Show duration estimates
- Progress indicators
- No hidden time costs
- "Save and continue later" options

#### Sequencing Support

- Clear step numbers
- Progress indicators
- Current step highlighted
- Summary of completed steps

#### Transition Support

- Clear endings
- "What's next" suggestions
- Gentle transitions
- No abrupt screen changes

---

## Part 7: Personalisation & Agency

### User Control

Users control:

- All visual settings
- All notification preferences
- Feature visibility
- Pace of use
- Data retention

### Personalisation Options

| Category | Options |
|----------|---------|
| Visual | Theme, contrast, text size |
| Motion | Reduced motion toggle |
| Content | Feature visibility, complexity |
| Pace | Quick/slow modes |
| Tone | Warmth level, formality |

### No Manipulation

The app never:

- Uses dark patterns
- Hides settings
- Makes disabling features difficult
- Requires justification for preferences
- Guilts users about choices

---

## Part 8: Design Checklist

### Before Releasing Any Feature

#### Literal Communication
- [ ] Language is direct and clear
- [ ] Instructions are complete and observable
- [ ] Terms are defined or obvious
- [ ] No idioms or unclear metaphors

#### Cognitive Load
- [ ] Information is chunked appropriately
- [ ] Choices are limited per screen
- [ ] Navigation is obvious
- [ ] Defaults are sensible

#### Trauma-Informed
- [ ] No surprise changes or popups
- [ ] User has control over all aspects
- [ ] No punishment patterns
- [ ] Errors are handled gently

#### Operational Clarity
- [ ] System state is visible
- [ ] Actions are transparent
- [ ] Feedback is provided
- [ ] Recovery is possible

#### Sensory Safety
- [ ] Visual calm maintained
- [ ] Motion is minimal/optional
- [ ] No audio requirements
- [ ] Touch targets adequate

#### Executive Function
- [ ] Task initiation is easy
- [ ] Working memory not overloaded
- [ ] Time requirements clear
- [ ] Transitions are smooth

#### Personalisation
- [ ] User controls all settings
- [ ] Preferences are respected
- [ ] No dark patterns
- [ ] Agency preserved

---

## Appendix: Anti-Patterns to Avoid

| Anti-Pattern | Why It Harms | Alternative |
|--------------|--------------|-------------|
| "Intuitive" design | Assumes NT cognition | Explicit, learnable design |
| Gamification | Creates pressure/addiction | Calm, non-competitive tools |
| Streaks | Punishes breaks | Neutral tracking |
| Social comparison | Creates shame | Individual focus |
| Hidden menus | Increases cognitive load | Visible navigation |
| Vague copy | Confuses literal processors | Clear, direct language |
| Surprise changes | Creates anxiety | Predictable behaviour |
| Required fields | Creates pressure | Optional fields with defaults |
| Auto-play media | Sensory assault | User-initiated media only |
| Time limits | Creates panic | Open-ended interactions |
