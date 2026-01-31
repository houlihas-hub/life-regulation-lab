import { useLocalStorage } from "./use-local-storage";
import { ManualSection, Cycle, Experiment } from "@shared/schema";
import { nanoid } from "nanoid";
import { 
  analyzePatterns, 
  getPatternMemory, 
  PatternMemory 
} from "@/lib/pattern-memory";
import { 
  generateDashboardSuggestions, 
  generateStateForecast,
  generateOMUpdateSuggestions,
  generateExperimentSuggestions,
  Suggestion,
  StateForecast 
} from "@/lib/adaptive-suggestions";

// ============================================
// TYPE DEFINITIONS FOR NEW FEATURES
// ============================================

// Body Factor Entry - daily tracking of physical state
export interface BodyFactorEntry {
  id: string;
  date: Date | string;
  sleep: number;       // 1-5 scale
  food: number;        // 1-5 scale
  hydration: number;   // 1-5 scale
  sensoryLoad: number; // 1-5 scale
  socialLoad: number;  // 1-5 scale
  hormones?: number;   // 1-5 scale (optional)
  illness?: boolean;   // optional
  notes?: string;
}

// Protocol - reusable RESET actions and strategies
export interface Protocol {
  id: string;
  title: string;
  category: 'reset' | 'grounding' | 'sensory' | 'rule';
  content: string;
  tags: string[];
  linkedCycleIds?: string[];
  createdAt: Date | string;
}

// Insight - collected from CLEAR entries, experiments, weekly reviews
export interface Insight {
  id: string;
  content: string;
  source: 'cycle' | 'experiment' | 'weekly_review' | 'monthly_review';
  sourceId?: string;
  date: Date | string;
  addedToOM: boolean;
  omSectionId?: string;
}

// Template - reusable layouts for protocols, experiments, reflections, dashboards
export type TemplateType = 'protocol' | 'experiment' | 'reflection' | 'dashboard';

export interface Template {
  id: string;
  name: string;
  description: string;
  type: TemplateType;
  content: Record<string, unknown>; // Flexible JSON structure for template data
  tags: string[];
  isBuiltIn: boolean; // True for default templates, false for user-created
  createdAt: Date | string;
  updatedAt?: Date | string;
}

// Pack categories for organizing and filtering
export type PackCategory = 'regulation' | 'sensory' | 'social' | 'workplace' | 'sleep' | 'movement' | 'mindfulness' | 'emergency' | 'practitioner' | 'custom';

// Protocol Pack - bundled set of protocols that can be enabled/disabled
export interface ProtocolPack {
  id: string;
  name: string;
  description: string;
  author: string;
  version: string;
  category: PackCategory;
  protocols: Protocol[];
  tags: string[];
  isEnabled: boolean;
  isBuiltIn: boolean; // True for default packs
  isEditable: boolean; // False for built-in, true for cloned/user packs
  isPractitionerPack?: boolean; // True for practitioner-grade packs
  createdAt: Date | string;
  updatedAt?: Date | string;
  // Future fields for selling/licensing
  license?: 'free' | 'personal' | 'commercial';
  price?: number;
  sourcePackId?: string; // Reference to original pack if cloned
}

// ============================================
// ROUTINE & RHYTHM TYPES (Version 13)
// ============================================

// Rhythm phases throughout the day
export type RhythmPhase = 'morning' | 'mid-day' | 'evening' | 'shutdown-safe' | 'sensory-safe';

// Pacing options for routine steps
export type PacingType = 'slow' | 'gentle' | 'moderate' | 'flexible';

// Individual step within a routine
export interface RoutineStep {
  id: string;
  title: string;
  description?: string;
  duration?: number; // in minutes
  sensoryNotes?: string; // sensory considerations for this step
  pacing: PacingType;
  hasTimer?: boolean; // whether to show countdown timer
  linkedProtocolId?: string; // optional link to a protocol
  linkedExperimentId?: string; // optional link to an experiment
  order: number;
}

// Complete routine with steps and metadata
export interface Routine {
  id: string;
  name: string;
  description: string;
  phase: RhythmPhase;
  steps: RoutineStep[];
  tags: string[];
  linkedOMSections?: string[]; // optional links to Operating Manual sections
  isActive: boolean;
  isPractitionerRoutine?: boolean; // for practitioner-grade routines
  estimatedDuration?: number; // total minutes
  capacityLevel?: 'low' | 'medium' | 'high'; // recommended capacity level
  sensoryContext?: 'low-stim' | 'moderate' | 'flexible'; // sensory environment
  createdAt: Date | string;
  updatedAt?: Date | string;
}

// Current capacity estimate (1-5 scale for each dimension)
export interface CapacityEstimate {
  id: string;
  date: Date | string;
  time: string; // HH:MM format
  energy: number; // 1-5
  sensoryLoad: number; // 1-5 (current load, not tolerance)
  cognitiveBandwidth: number; // 1-5
  emotionalCapacity: number; // 1-5
  overallCapacity: number; // calculated average
  notes?: string;
}

// ============================================
// CONTEXTUAL OVERLAY TYPES (Version 14)
// ============================================

// Built-in context types
export type ContextType = 'home' | 'work' | 'travel' | 'social' | 'recovery' | 'shutdown-risk' | 'custom';

// Risk level for context-specific warnings
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

// Context-specific overlay adjustments
export interface ContextOverlay {
  id: string;
  contextId: string;
  // Which items are emphasized/de-emphasized in this context
  prioritizedRoutineIds: string[];
  prioritizedProtocolIds: string[];
  prioritizedExperimentIds: string[];
  prioritizedOMSectionIds: string[];
  prioritizedPackIds: string[];
  // Items to hide/minimize in this context
  hiddenRoutineIds: string[];
  hiddenProtocolIds: string[];
  hiddenExperimentIds: string[];
  hiddenOMSectionIds: string[];
  hiddenPackIds: string[];
  // Sensory adjustments for this context
  defaultSensoryContext: 'low-stim' | 'moderate' | 'high-stim' | 'flexible';
  sensoryWarnings: string[]; // e.g., "fluorescent lighting", "loud environment"
  // Context-specific suggestions enabled
  suggestionsEnabled: boolean;
  // Display toggles
  showSensoryWarnings: boolean;
  showRiskFactors: boolean;
}

// User context profile with customization
export interface UserContext {
  id: string;
  name: string;
  type: ContextType;
  description: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class (e.g., "blue", "green", "purple")
  // Default settings for this context
  defaultRoutineIds: string[]; // Routines to suggest in this context
  defaultPackIds: string[]; // Protocol packs to prioritize
  defaultCapacityLevel: 'low' | 'medium' | 'high';
  // Risk monitoring
  riskFactors: string[]; // What to watch for in this context
  riskLevel: RiskLevel;
  // Context-specific insights and notes
  insights: string[];
  notes: string;
  // Overlay configuration
  overlay: ContextOverlay;
  // Metadata
  isBuiltIn: boolean;
  isPractitionerContext?: boolean;
  isActive: boolean; // Currently selected context
  createdAt: Date | string;
  updatedAt?: Date | string;
}

// Active context state
export interface ActiveContextState {
  currentContextId: string | null;
  lastContextSwitch: Date | string | null;
  contextHistory: { contextId: string; timestamp: Date | string }[];
}

// ============================================
// DEFAULT DATA
// ============================================

const DEFAULT_MANUAL_SECTIONS: ManualSection[] = [
  { id: "1", title: "Patterns", content: "Common triggers include sensory overload, unexpected schedule changes, and hunger.", order: 0, isCustom: false },
  { id: "2", title: "Early Signs", content: "Clenched jaw, shallow breathing, irritability, inability to focus on speech.", order: 1, isCustom: false },
  { id: "3", title: "Shutdown Profile", content: "Need quiet, dark room. No questions. Weighted blanket.", order: 2, isCustom: false },
  { id: "4", title: "Aftermath Needs", content: "Hydration, gentle movement, validation, low cognitive load tasks.", order: 3, isCustom: false },
  { id: "5", title: "Re-Entry Plan", content: "Start with one small task. Communicate status to team/family.", order: 4, isCustom: false },
  { id: "6", title: "Working Rules", content: "No meetings before 10am. Headphones on means 'do not disturb'.", order: 5, isCustom: false },
];

const DEFAULT_PROTOCOLS: Protocol[] = [
  { id: "p1", title: "5-4-3-2-1 Grounding", category: "grounding", content: "Name 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste.", tags: ["sensory", "anxiety"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p2", title: "Cold Water Reset", category: "reset", content: "Splash cold water on face or hold ice cubes. Activates dive reflex.", tags: ["physical", "quick"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p3", title: "Noise Reduction", category: "sensory", content: "Put on noise-cancelling headphones or earplugs. Move to quiet space.", tags: ["auditory", "overload"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p4", title: "If Overwhelmed -> Weighted Blanket", category: "rule", content: "When feeling overwhelmed, immediately use weighted blanket for 10 minutes.", tags: ["shutdown", "pressure"], linkedCycleIds: [], createdAt: new Date() },
];

const DEFAULT_TEMPLATES: Template[] = [
  {
    id: "tpl-1",
    name: "Quick Reset Protocol",
    description: "A simple template for creating fast regulation protocols",
    type: "protocol",
    content: {
      category: "reset",
      structure: ["What triggers this?", "First step", "Recovery check"],
      estimatedTime: "2-5 minutes"
    },
    tags: ["quick", "reset"],
    isBuiltIn: true,
    createdAt: new Date()
  },
  {
    id: "tpl-2",
    name: "Weekly Experiment",
    description: "Template for testing new strategies over a week",
    type: "experiment",
    content: {
      duration: "7 days",
      checkpoints: ["Day 1", "Day 3", "Day 7"],
      questions: ["What am I testing?", "How will I measure success?", "What's my backup plan?"]
    },
    tags: ["experiment", "weekly"],
    isBuiltIn: true,
    createdAt: new Date()
  },
  {
    id: "tpl-3",
    name: "Daily Reflection",
    description: "Simple daily check-in template",
    type: "reflection",
    content: {
      prompts: ["How do I feel right now?", "What helped today?", "What was hard?", "One thing I learned"],
      timeEstimate: "5-10 minutes"
    },
    tags: ["daily", "reflection"],
    isBuiltIn: true,
    createdAt: new Date()
  },
];

const DEFAULT_PROTOCOL_PACKS: ProtocolPack[] = [
  {
    id: "pack-starter",
    name: "Starter Pack",
    description: "Essential regulation strategies for getting started",
    author: "Life Lab",
    version: "1.0",
    category: "regulation",
    protocols: [
      { id: "sp-1", title: "Deep Breathing 4-7-8", category: "grounding", content: "Breathe in for 4 counts, hold for 7, exhale for 8. Repeat 3 times.", tags: ["breathing", "calm"], linkedCycleIds: [], createdAt: new Date() },
      { id: "sp-2", title: "Body Scan Check", category: "grounding", content: "Close eyes. Notice tension in head, shoulders, stomach, hands. Breathe into each area.", tags: ["body", "awareness"], linkedCycleIds: [], createdAt: new Date() },
      { id: "sp-3", title: "Safe Place Visualization", category: "reset", content: "Picture your safest, calmest place. Notice colors, sounds, textures. Stay there 2 minutes.", tags: ["visual", "calm"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["beginner", "essential"],
    isEnabled: true,
    isBuiltIn: true,
    isEditable: false,
    license: "free",
    createdAt: new Date()
  },
  {
    id: "pack-sensory",
    name: "Sensory Toolkit",
    description: "Strategies for managing sensory overload and seeking regulation",
    author: "Life Lab",
    version: "1.0",
    category: "sensory",
    protocols: [
      { id: "st-1", title: "Dim the Lights", category: "sensory", content: "Reduce visual input: dim lights, close blinds, or use sunglasses indoors.", tags: ["visual", "overload"], linkedCycleIds: [], createdAt: new Date() },
      { id: "st-2", title: "Pressure Input", category: "sensory", content: "Apply deep pressure: weighted blanket, tight hug, or press hands together hard.", tags: ["proprioceptive", "calming"], linkedCycleIds: [], createdAt: new Date() },
      { id: "st-3", title: "White Noise Shield", category: "sensory", content: "Use white noise, brown noise, or familiar music to block unpredictable sounds.", tags: ["auditory", "masking"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["sensory", "overload"],
    isEnabled: false,
    isBuiltIn: true,
    isEditable: false,
    license: "free",
    createdAt: new Date()
  },
  {
    id: "pack-work",
    name: "Workplace Survival",
    description: "Discreet strategies for managing dysregulation at work",
    author: "Life Lab",
    version: "1.0",
    category: "workplace",
    protocols: [
      { id: "wp-1", title: "Bathroom Break Reset", category: "reset", content: "Excuse yourself. Cold water on wrists. 5 slow breaths. Return when ready.", tags: ["discreet", "quick"], linkedCycleIds: [], createdAt: new Date() },
      { id: "wp-2", title: "Meeting Buffer", category: "rule", content: "Block 10 minutes before and after meetings for transition time.", tags: ["scheduling", "prevention"], linkedCycleIds: [], createdAt: new Date() },
      { id: "wp-3", title: "Desk Grounding", category: "grounding", content: "Feel feet on floor, hands on desk. Name 3 objects you see. Slow exhale.", tags: ["discreet", "grounding"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["work", "discreet"],
    isEnabled: false,
    isBuiltIn: true,
    isEditable: false,
    license: "free",
    createdAt: new Date()
  },
  {
    id: "pack-sleep",
    name: "Sleep & Wind-Down",
    description: "Evening regulation and sleep preparation protocols",
    author: "Life Lab",
    version: "1.0",
    category: "sleep",
    protocols: [
      { id: "sl-1", title: "Screen Dimming Ritual", category: "sensory", content: "30 minutes before bed: dim all screens to warmest setting, reduce brightness to 50%.", tags: ["evening", "visual"], linkedCycleIds: [], createdAt: new Date() },
      { id: "sl-2", title: "Progressive Muscle Relaxation", category: "grounding", content: "Tense each muscle group for 5 seconds, then release. Start with toes, work up to face.", tags: ["body", "sleep"], linkedCycleIds: [], createdAt: new Date() },
      { id: "sl-3", title: "Tomorrow's Brain Dump", category: "reset", content: "Write down 3 things to do tomorrow. Close the notebook. Your brain can let go now.", tags: ["cognitive", "worry"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["sleep", "evening", "wind-down"],
    isEnabled: false,
    isBuiltIn: true,
    isEditable: false,
    license: "free",
    createdAt: new Date()
  },
  {
    id: "pack-emergency",
    name: "Emergency Reset",
    description: "Quick-access strategies for acute dysregulation",
    author: "Life Lab",
    version: "1.0",
    category: "emergency",
    protocols: [
      { id: "em-1", title: "Ice Dive Response", category: "reset", content: "Fill bowl with ice water. Submerge face for 10-30 seconds. Activates parasympathetic system.", tags: ["physical", "intense"], linkedCycleIds: [], createdAt: new Date() },
      { id: "em-2", title: "TIPP Skill", category: "reset", content: "Temperature (cold), Intense exercise (2 min), Paced breathing, Paired muscle relaxation.", tags: ["dbt", "crisis"], linkedCycleIds: [], createdAt: new Date() },
      { id: "em-3", title: "Safe Person Contact", category: "rule", content: "Text or call your designated safe person. Use pre-agreed signal if words are hard.", tags: ["social", "support"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["emergency", "crisis", "acute"],
    isEnabled: false,
    isBuiltIn: true,
    isEditable: false,
    license: "free",
    createdAt: new Date()
  },
  {
    id: "pack-practitioner-assessment",
    name: "Practitioner Assessment Pack",
    description: "Professional tools for initial client assessment and profiling",
    author: "Life Lab",
    version: "1.0",
    category: "practitioner",
    protocols: [
      { id: "pa-1", title: "Sensory Profile Interview", category: "grounding", content: "Guide client through sensory preferences: visual, auditory, tactile, proprioceptive, vestibular responses.", tags: ["assessment", "sensory"], linkedCycleIds: [], createdAt: new Date() },
      { id: "pa-2", title: "Regulation History Mapping", category: "grounding", content: "Explore past regulation strategies: what worked, what didn't, current coping patterns.", tags: ["assessment", "history"], linkedCycleIds: [], createdAt: new Date() },
      { id: "pa-3", title: "Support Network Mapping", category: "grounding", content: "Identify safe people, places, and resources. Note accessibility and reliability.", tags: ["assessment", "support"], linkedCycleIds: [], createdAt: new Date() },
    ],
    tags: ["practitioner", "assessment", "professional"],
    isEnabled: false,
    isBuiltIn: true,
    isEditable: false,
    isPractitionerPack: true,
    license: "free",
    createdAt: new Date()
  },
];

// Default routines for different phases and capacity levels
const DEFAULT_ROUTINES: Routine[] = [
  {
    id: "routine-morning-gentle",
    name: "Gentle Morning Start",
    description: "A calm, low-demand morning routine for building capacity gradually",
    phase: "morning",
    steps: [
      { id: "gms-1", title: "Wake Gently", description: "Stay in bed for 2-3 minutes. No phone. Just breathe.", duration: 3, pacing: "slow", order: 0 },
      { id: "gms-2", title: "Hydrate", description: "Drink a glass of water before anything else.", duration: 2, pacing: "gentle", order: 1 },
      { id: "gms-3", title: "Sensory Check", description: "Notice: Light level okay? Sounds manageable? Temperature comfortable?", duration: 2, pacing: "slow", sensoryNotes: "Adjust environment before continuing if needed", order: 2 },
      { id: "gms-4", title: "Gentle Movement", description: "Stretch, walk around room, or do light body movements.", duration: 5, pacing: "gentle", order: 3 },
      { id: "gms-5", title: "Nourishment", description: "Eat something simple. Don't overthink it.", duration: 10, pacing: "flexible", order: 4 },
    ],
    tags: ["morning", "gentle", "low-capacity"],
    isActive: true,
    capacityLevel: "low",
    sensoryContext: "low-stim",
    estimatedDuration: 22,
    createdAt: new Date()
  },
  {
    id: "routine-midday-reset",
    name: "Midday Reset",
    description: "A brief pause to check in and recalibrate mid-day",
    phase: "mid-day",
    steps: [
      { id: "mdr-1", title: "Pause Current Task", description: "Set a natural stopping point. Save your work.", duration: 2, pacing: "gentle", order: 0 },
      { id: "mdr-2", title: "Body Scan", description: "Quick check: Tension? Hunger? Thirst? Need bathroom?", duration: 2, pacing: "slow", order: 1 },
      { id: "mdr-3", title: "Sensory Reset", description: "Step away from screens. Look at something distant. Reduce noise if possible.", duration: 3, pacing: "gentle", sensoryNotes: "This step is especially important after screen-heavy work", order: 2 },
      { id: "mdr-4", title: "Move", description: "Walk, stretch, or change position for a few minutes.", duration: 5, pacing: "moderate", order: 3 },
      { id: "mdr-5", title: "Refuel", description: "Snack and hydrate if needed.", duration: 5, pacing: "flexible", order: 4 },
    ],
    tags: ["midday", "reset", "break"],
    isActive: true,
    capacityLevel: "medium",
    sensoryContext: "moderate",
    estimatedDuration: 17,
    createdAt: new Date()
  },
  {
    id: "routine-evening-wind",
    name: "Evening Wind-Down",
    description: "Transition from active day to restful evening",
    phase: "evening",
    steps: [
      { id: "ewd-1", title: "Day Closing", description: "Review what got done. Acknowledge effort, not just outcomes.", duration: 5, pacing: "slow", order: 0 },
      { id: "ewd-2", title: "Tomorrow Prep", description: "One small thing ready for morning (clothes, bag, etc.)", duration: 5, pacing: "gentle", order: 1 },
      { id: "ewd-3", title: "Sensory Softening", description: "Dim lights, reduce noise, maybe add calming scents or sounds.", duration: 3, pacing: "slow", sensoryNotes: "This signals to your system that the active day is ending", order: 2 },
      { id: "ewd-4", title: "Screen Sunset", description: "Set a time to stop screens. Switch to low-stimulation activities.", duration: 2, pacing: "gentle", order: 3 },
      { id: "ewd-5", title: "Comfort Ritual", description: "Something pleasant: tea, reading, music, gentle stretching.", duration: 15, pacing: "slow", order: 4 },
    ],
    tags: ["evening", "wind-down", "transition"],
    isActive: true,
    capacityLevel: "low",
    sensoryContext: "low-stim",
    estimatedDuration: 30,
    createdAt: new Date()
  },
  {
    id: "routine-shutdown-safe",
    name: "Shutdown Safety Routine",
    description: "For when capacity is very low or shutdown is imminent/occurring",
    phase: "shutdown-safe",
    steps: [
      { id: "sds-1", title: "Stop All Demands", description: "Nothing is required right now. Tasks can wait.", duration: 1, pacing: "slow", order: 0 },
      { id: "sds-2", title: "Safe Space", description: "Go to your designated quiet/safe spot if possible.", duration: 2, pacing: "slow", sensoryNotes: "Low light, reduced sound, familiar textures", order: 1 },
      { id: "sds-3", title: "Pressure/Comfort", description: "Weighted blanket, tight hug, compression if it helps.", duration: 10, pacing: "slow", order: 2 },
      { id: "sds-4", title: "Minimal Input", description: "No questions, no decisions, no conversation unless wanted.", duration: 15, pacing: "slow", order: 3 },
      { id: "sds-5", title: "Time Signal", description: "Set a gentle timer for check-in. No rush to 'recover'.", duration: 1, pacing: "slow", hasTimer: true, order: 4 },
    ],
    tags: ["shutdown", "safety", "low-capacity", "crisis"],
    isActive: true,
    capacityLevel: "low",
    sensoryContext: "low-stim",
    estimatedDuration: 29,
    createdAt: new Date()
  },
  {
    id: "routine-sensory-safe",
    name: "Sensory Overload Recovery",
    description: "For managing and recovering from sensory overwhelm",
    phase: "sensory-safe",
    steps: [
      { id: "ssr-1", title: "Reduce Input", description: "Remove or move away from sensory sources (noise, lights, crowds).", duration: 2, pacing: "slow", sensoryNotes: "Priority: stop the incoming overload", order: 0 },
      { id: "ssr-2", title: "Protective Gear", description: "Noise-canceling headphones, sunglasses, or other sensory shields.", duration: 1, pacing: "gentle", order: 1 },
      { id: "ssr-3", title: "Grounding Touch", description: "Hold something with a comforting texture. Focus on that sensation.", duration: 5, pacing: "slow", order: 2 },
      { id: "ssr-4", title: "Regulate Breathing", description: "Slow, deep breaths. Exhale longer than inhale.", duration: 5, pacing: "slow", order: 3 },
      { id: "ssr-5", title: "Wait It Out", description: "Stay in reduced-input state until system calms. No timeline pressure.", duration: 15, pacing: "slow", order: 4 },
    ],
    tags: ["sensory", "overload", "recovery"],
    isActive: true,
    capacityLevel: "low",
    sensoryContext: "low-stim",
    estimatedDuration: 28,
    createdAt: new Date()
  },
  {
    id: "routine-practitioner-intake",
    name: "Client Intake Rhythm",
    description: "Practitioner routine for initial client sessions",
    phase: "morning",
    steps: [
      { id: "pir-1", title: "Welcome & Orient", description: "Explain what this session involves. Check consent and comfort.", duration: 5, pacing: "gentle", order: 0 },
      { id: "pir-2", title: "Current State Check", description: "How is the client feeling right now? Capacity level?", duration: 3, pacing: "gentle", order: 1 },
      { id: "pir-3", title: "History Overview", description: "Brief exploration of regulation history and patterns.", duration: 15, pacing: "moderate", order: 2 },
      { id: "pir-4", title: "Sensory Profile", description: "Identify sensory preferences and sensitivities.", duration: 10, pacing: "gentle", sensoryNotes: "Be attentive to client's sensory state during this discussion", order: 3 },
      { id: "pir-5", title: "Goals & Hopes", description: "What does the client want from working together?", duration: 10, pacing: "gentle", order: 4 },
      { id: "pir-6", title: "Session Close", description: "Summarize, set next steps, check how they're feeling.", duration: 5, pacing: "slow", order: 5 },
    ],
    tags: ["practitioner", "intake", "assessment"],
    isActive: false,
    isPractitionerRoutine: true,
    capacityLevel: "medium",
    sensoryContext: "moderate",
    estimatedDuration: 48,
    createdAt: new Date()
  },
];

// Helper to create a default overlay for a context
const createDefaultOverlay = (contextId: string, sensoryContext: 'low-stim' | 'moderate' | 'high-stim' | 'flexible' = 'moderate'): ContextOverlay => ({
  id: `overlay-${contextId}`,
  contextId,
  prioritizedRoutineIds: [],
  prioritizedProtocolIds: [],
  prioritizedExperimentIds: [],
  prioritizedOMSectionIds: [],
  prioritizedPackIds: [],
  hiddenRoutineIds: [],
  hiddenProtocolIds: [],
  hiddenExperimentIds: [],
  hiddenOMSectionIds: [],
  hiddenPackIds: [],
  defaultSensoryContext: sensoryContext,
  sensoryWarnings: [],
  suggestionsEnabled: true,
  showSensoryWarnings: true,
  showRiskFactors: true,
});

// Default context profiles
const DEFAULT_CONTEXTS: UserContext[] = [
  {
    id: "ctx-home",
    name: "Home",
    type: "home",
    description: "Your safe, familiar home environment",
    icon: "Home",
    color: "blue",
    defaultRoutineIds: ["routine-morning-gentle", "routine-evening-wind"],
    defaultPackIds: ["pack-starter"],
    defaultCapacityLevel: "medium",
    riskFactors: ["isolation", "unstructured time", "screen overuse"],
    riskLevel: "low",
    insights: [],
    notes: "",
    overlay: createDefaultOverlay("ctx-home", "low-stim"),
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
  {
    id: "ctx-work",
    name: "Work",
    type: "work",
    description: "Professional or focused work environment",
    icon: "Briefcase",
    color: "slate",
    defaultRoutineIds: ["routine-midday-reset"],
    defaultPackIds: ["pack-workplace"],
    defaultCapacityLevel: "medium",
    riskFactors: ["social demands", "sensory overload", "interruptions", "deadlines"],
    riskLevel: "moderate",
    insights: [],
    notes: "",
    overlay: createDefaultOverlay("ctx-work", "moderate"),
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
  {
    id: "ctx-travel",
    name: "Travel",
    type: "travel",
    description: "Away from home, on the move",
    icon: "Plane",
    color: "amber",
    defaultRoutineIds: [],
    defaultPackIds: ["pack-sensory"],
    defaultCapacityLevel: "low",
    riskFactors: ["unpredictability", "sensory overwhelm", "disrupted routines", "fatigue"],
    riskLevel: "moderate",
    insights: [],
    notes: "",
    overlay: { ...createDefaultOverlay("ctx-travel", "high-stim"), sensoryWarnings: ["unfamiliar sounds", "crowds", "irregular schedule"] },
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
  {
    id: "ctx-social",
    name: "Social",
    type: "social",
    description: "Social gatherings, events, or interactions",
    icon: "Users",
    color: "purple",
    defaultRoutineIds: [],
    defaultPackIds: ["pack-sensory", "pack-starter"],
    defaultCapacityLevel: "medium",
    riskFactors: ["masking fatigue", "social overwhelm", "sensory accumulation", "escape difficulty"],
    riskLevel: "moderate",
    insights: [],
    notes: "",
    overlay: { ...createDefaultOverlay("ctx-social", "moderate"), sensoryWarnings: ["conversation noise", "emotional demands", "unexpected interactions"] },
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
  {
    id: "ctx-recovery",
    name: "Recovery",
    type: "recovery",
    description: "Post-event or low-capacity recovery mode",
    icon: "Battery",
    color: "green",
    defaultRoutineIds: ["routine-sensory-safe", "routine-evening-wind"],
    defaultPackIds: ["pack-sensory", "pack-starter"],
    defaultCapacityLevel: "low",
    riskFactors: ["pushing too soon", "guilt", "ignoring needs"],
    riskLevel: "low",
    insights: [],
    notes: "",
    overlay: createDefaultOverlay("ctx-recovery", "low-stim"),
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
  {
    id: "ctx-shutdown-risk",
    name: "Shutdown Risk",
    type: "shutdown-risk",
    description: "High risk of or approaching shutdown state",
    icon: "AlertTriangle",
    color: "red",
    defaultRoutineIds: ["routine-shutdown-safe", "routine-sensory-safe"],
    defaultPackIds: ["pack-sensory", "pack-emergency"],
    defaultCapacityLevel: "low",
    riskFactors: ["immediate shutdown", "loss of speech", "freeze response", "dissociation"],
    riskLevel: "critical",
    insights: [],
    notes: "",
    overlay: { ...createDefaultOverlay("ctx-shutdown-risk", "low-stim"), sensoryWarnings: ["any additional input may be harmful"] },
    isBuiltIn: true,
    isActive: false,
    createdAt: new Date()
  },
];

// ============================================
// OPERATING MANUAL HOOK
// ============================================

export function useManual() {
  const [sections, setSections] = useLocalStorage<ManualSection[]>("life-lab-manual", DEFAULT_MANUAL_SECTIONS);

  const addSection = (title: string, content: string) => {
    const newSection: ManualSection = {
      id: nanoid(),
      title,
      content,
      order: sections.length,
      isCustom: true,
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (id: string, updates: Partial<ManualSection>) => {
    setSections(sections.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
  };

  const reorderSections = (newOrder: ManualSection[]) => {
    setSections(newOrder.map((s, idx) => ({ ...s, order: idx })));
  };

  const appendToSection = (sectionId: string, text: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      updateSection(sectionId, { content: section.content + "\n\n" + text });
    }
  };

  return { sections, addSection, updateSection, deleteSection, reorderSections, appendToSection };
}

// ============================================
// CYCLES HOOK
// ============================================

export function useCycles() {
  const [rawCycles, setCycles] = useLocalStorage<Cycle[]>("life-lab-cycles", []);
  
  // Rehydrate dates from localStorage (stored as ISO strings)
  const cycles = rawCycles.map(c => ({
    ...c,
    date: typeof c.date === 'string' ? new Date(c.date) : c.date
  }));

  const addCycle = (cycleData: Omit<Cycle, "id" | "date">) => {
    const newCycle: Cycle = {
      ...cycleData,
      id: nanoid(),
      date: new Date(),
    };
    setCycles((prev) => [newCycle, ...prev]);
    return newCycle.id;
  };
  
  const updateCycle = (id: string, updates: Partial<Cycle>) => {
    setCycles(rawCycles.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCycle = (id: string) => {
    setCycles(rawCycles.filter(c => c.id !== id));
  };

  const getCycleById = (id: string) => {
    return cycles.find(c => c.id === id);
  };

  return { cycles, addCycle, updateCycle, deleteCycle, getCycleById };
}

// ============================================
// EXPERIMENTS HOOK
// ============================================

export function useExperiments() {
  const [rawExperiments, setExperiments] = useLocalStorage<Experiment[]>("life-lab-experiments", []);

  // Rehydrate dates from localStorage (stored as ISO strings)
  const experiments = rawExperiments.map(e => ({
    ...e,
    startDate: e.startDate ? (typeof e.startDate === 'string' ? new Date(e.startDate) : e.startDate) : null
  }));

  const addExperiment = (data: Omit<Experiment, "id" | "startDate" | "status">) => {
    const newExp: Experiment = {
      ...data,
      id: nanoid(),
      startDate: new Date(),
      status: "active",
      results: "",
      insights: "",
    };
    setExperiments((prev) => [newExp, ...prev]);
  };

  const updateExperiment = (id: string, updates: Partial<Experiment>) => {
    setExperiments(rawExperiments.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteExperiment = (id: string) => {
    setExperiments(rawExperiments.filter(e => e.id !== id));
  };

  return { experiments, addExperiment, updateExperiment, deleteExperiment };
}

// ============================================
// BODY FACTORS HOOK
// ============================================

export function useBodyFactors() {
  const [rawEntries, setEntries] = useLocalStorage<BodyFactorEntry[]>("life-lab-body-factors", []);

  // Rehydrate dates
  const entries = rawEntries.map(e => ({
    ...e,
    date: typeof e.date === 'string' ? new Date(e.date) : e.date
  }));

  const addEntry = (data: Omit<BodyFactorEntry, "id" | "date">): string => {
    const newId = nanoid();
    const newEntry: BodyFactorEntry = {
      ...data,
      id: newId,
      date: new Date(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    return newId;
  };

  const updateEntry = (id: string, updates: Partial<BodyFactorEntry>) => {
    setEntries(rawEntries.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const getTodayEntry = (): BodyFactorEntry | undefined => {
    const today = new Date().toDateString();
    return rawEntries.find(e => new Date(e.date).toDateString() === today);
  };

  const getOrCreateTodayEntry = (defaults: Omit<BodyFactorEntry, "id" | "date">): string => {
    const existing = getTodayEntry();
    if (existing) {
      return existing.id;
    }
    return addEntry(defaults);
  };

  const getEntriesForWeek = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return entries.filter(e => new Date(e.date) >= weekAgo);
  };

  return { entries, addEntry, updateEntry, getTodayEntry, getOrCreateTodayEntry, getEntriesForWeek };
}

// ============================================
// PROTOCOLS HOOK
// ============================================

export function useProtocols() {
  const [rawProtocols, setProtocols] = useLocalStorage<Protocol[]>("life-lab-protocols", DEFAULT_PROTOCOLS);

  // Rehydrate dates
  const protocols = rawProtocols.map(p => ({
    ...p,
    createdAt: typeof p.createdAt === 'string' ? new Date(p.createdAt) : p.createdAt
  }));

  const addProtocol = (data: Omit<Protocol, "id" | "createdAt">) => {
    const newProtocol: Protocol = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setProtocols((prev) => [newProtocol, ...prev]);
  };

  const updateProtocol = (id: string, updates: Partial<Protocol>) => {
    setProtocols(rawProtocols.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProtocol = (id: string) => {
    setProtocols(rawProtocols.filter(p => p.id !== id));
  };

  const linkProtocolToCycle = (protocolId: string, cycleId: string) => {
    const protocol = rawProtocols.find(p => p.id === protocolId);
    if (protocol) {
      const linkedIds = protocol.linkedCycleIds || [];
      if (!linkedIds.includes(cycleId)) {
        updateProtocol(protocolId, { linkedCycleIds: [...linkedIds, cycleId] });
      }
    }
  };

  const getByCategory = (category: Protocol['category']) => {
    return protocols.filter(p => p.category === category);
  };

  return { protocols, addProtocol, updateProtocol, deleteProtocol, linkProtocolToCycle, getByCategory };
}

// ============================================
// ROUTINES HOOK (Version 13)
// ============================================

export function useRoutines() {
  const [rawRoutines, setRoutines] = useLocalStorage<Routine[]>("life-lab-routines", DEFAULT_ROUTINES);

  // Rehydrate dates
  const routines = rawRoutines.map(r => ({
    ...r,
    createdAt: typeof r.createdAt === 'string' ? new Date(r.createdAt) : r.createdAt,
    updatedAt: r.updatedAt ? (typeof r.updatedAt === 'string' ? new Date(r.updatedAt) : r.updatedAt) : undefined
  }));

  const addRoutine = (data: Omit<Routine, "id" | "createdAt">) => {
    const newRoutine: Routine = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setRoutines((prev) => [newRoutine, ...prev]);
    return newRoutine.id;
  };

  const updateRoutine = (id: string, updates: Partial<Routine>) => {
    setRoutines(rawRoutines.map(r => r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r));
  };

  const deleteRoutine = (id: string) => {
    setRoutines(rawRoutines.filter(r => r.id !== id));
  };

  const toggleActive = (id: string) => {
    const routine = rawRoutines.find(r => r.id === id);
    if (routine) {
      updateRoutine(id, { isActive: !routine.isActive });
    }
  };

  const getByPhase = (phase: RhythmPhase) => {
    return routines.filter(r => r.phase === phase);
  };

  const getActiveRoutines = () => {
    return routines.filter(r => r.isActive);
  };

  const getPractitionerRoutines = () => {
    return routines.filter(r => r.isPractitionerRoutine);
  };

  const getByCapacityLevel = (level: 'low' | 'medium' | 'high') => {
    return routines.filter(r => r.capacityLevel === level);
  };

  // Get suggested routines based on current time and capacity
  const getSuggestedRoutines = (currentCapacity?: number) => {
    const hour = new Date().getHours();
    let phase: RhythmPhase;
    
    if (hour >= 5 && hour < 12) {
      phase = 'morning';
    } else if (hour >= 12 && hour < 17) {
      phase = 'mid-day';
    } else {
      phase = 'evening';
    }

    let suggestions = routines.filter(r => r.phase === phase && r.isActive);

    // If capacity is very low, prioritize shutdown-safe or sensory-safe routines
    if (currentCapacity !== undefined && currentCapacity <= 2) {
      const safeRoutines = routines.filter(r => 
        (r.phase === 'shutdown-safe' || r.phase === 'sensory-safe') && r.isActive
      );
      suggestions = [...safeRoutines, ...suggestions];
    }

    // Filter by capacity level if provided
    if (currentCapacity !== undefined) {
      const capacityLevel = currentCapacity <= 2 ? 'low' : currentCapacity <= 3.5 ? 'medium' : 'high';
      suggestions = suggestions.filter(r => 
        !r.capacityLevel || r.capacityLevel === capacityLevel || r.capacityLevel === 'low'
      );
    }

    return suggestions.slice(0, 3); // Return top 3 suggestions
  };

  return { 
    routines, 
    addRoutine, 
    updateRoutine, 
    deleteRoutine, 
    toggleActive,
    getByPhase, 
    getActiveRoutines,
    getPractitionerRoutines,
    getByCapacityLevel,
    getSuggestedRoutines
  };
}

// ============================================
// CAPACITY ESTIMATES HOOK (Version 13)
// ============================================

export function useCapacityEstimates() {
  const [rawEstimates, setEstimates] = useLocalStorage<CapacityEstimate[]>("life-lab-capacity-estimates", []);

  // Rehydrate dates
  const estimates = rawEstimates.map(e => ({
    ...e,
    date: typeof e.date === 'string' ? new Date(e.date) : e.date
  }));

  const addEstimate = (data: Omit<CapacityEstimate, "id" | "overallCapacity">) => {
    // Invert sensory load: high sensory load (5) = low capacity contribution, low load (1) = high capacity
    const invertedSensoryLoad = 6 - data.sensoryLoad;
    const overall = (data.energy + invertedSensoryLoad + data.cognitiveBandwidth + data.emotionalCapacity) / 4;
    const newEstimate: CapacityEstimate = {
      ...data,
      id: nanoid(),
      overallCapacity: Math.round(overall * 10) / 10, // Round to 1 decimal
    };
    setEstimates((prev) => [newEstimate, ...prev]);
    return newEstimate;
  };

  const getTodayEstimates = () => {
    const today = new Date().toDateString();
    return estimates.filter(e => new Date(e.date).toDateString() === today);
  };

  const getLatestEstimate = () => {
    const today = getTodayEstimates();
    return today.length > 0 ? today[0] : null;
  };

  const getRecentEstimates = (days: number = 7) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return estimates.filter(e => new Date(e.date) >= cutoff);
  };

  const getAverageCapacity = (days: number = 7) => {
    const recent = getRecentEstimates(days);
    if (recent.length === 0) return null;
    const avg = recent.reduce((sum, e) => sum + e.overallCapacity, 0) / recent.length;
    return Math.round(avg * 10) / 10;
  };

  const deleteEstimate = (id: string) => {
    setEstimates(rawEstimates.filter(e => e.id !== id));
  };

  return { 
    estimates, 
    addEstimate, 
    getTodayEstimates, 
    getLatestEstimate, 
    getRecentEstimates,
    getAverageCapacity,
    deleteEstimate 
  };
}

// ============================================
// CONTEXTS HOOK (Version 14)
// ============================================

export function useContexts() {
  const [rawContexts, setContexts] = useLocalStorage<UserContext[]>("life-lab-contexts", DEFAULT_CONTEXTS);
  const [activeState, setActiveState] = useLocalStorage<ActiveContextState>("life-lab-active-context", {
    currentContextId: null,
    lastContextSwitch: null,
    contextHistory: []
  });

  // Rehydrate dates
  const contexts = rawContexts.map(c => ({
    ...c,
    createdAt: typeof c.createdAt === 'string' ? new Date(c.createdAt) : c.createdAt,
    updatedAt: c.updatedAt ? (typeof c.updatedAt === 'string' ? new Date(c.updatedAt) : c.updatedAt) : undefined
  }));

  const activeContext = contexts.find(c => c.id === activeState.currentContextId) || null;

  const setActiveContext = (contextId: string | null) => {
    // Update contexts to reflect active state
    setContexts(rawContexts.map(c => ({
      ...c,
      isActive: c.id === contextId
    })));

    // Update active state with history
    const now = new Date();
    setActiveState({
      currentContextId: contextId,
      lastContextSwitch: now,
      contextHistory: contextId 
        ? [{ contextId, timestamp: now }, ...activeState.contextHistory.slice(0, 19)]
        : activeState.contextHistory
    });
  };

  const addContext = (data: Omit<UserContext, "id" | "createdAt" | "overlay" | "isBuiltIn">) => {
    const id = nanoid();
    const newContext: UserContext = {
      ...data,
      id,
      overlay: createDefaultOverlay(id, 'moderate'),
      isBuiltIn: false,
      createdAt: new Date(),
    };
    setContexts((prev) => [...prev, newContext]);
    return id;
  };

  const updateContext = (id: string, updates: Partial<UserContext>) => {
    setContexts(rawContexts.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date() } : c));
  };

  const updateOverlay = (contextId: string, overlayUpdates: Partial<ContextOverlay>) => {
    setContexts(rawContexts.map(c => 
      c.id === contextId 
        ? { ...c, overlay: { ...c.overlay, ...overlayUpdates }, updatedAt: new Date() } 
        : c
    ));
  };

  const deleteContext = (id: string) => {
    // Can only delete custom contexts
    const context = rawContexts.find(c => c.id === id);
    if (context && !context.isBuiltIn) {
      setContexts(rawContexts.filter(c => c.id !== id));
      if (activeState.currentContextId === id) {
        setActiveContext(null);
      }
    }
  };

  const getByType = (type: ContextType) => {
    return contexts.filter(c => c.type === type);
  };

  const getBuiltInContexts = () => {
    return contexts.filter(c => c.isBuiltIn);
  };

  const getCustomContexts = () => {
    return contexts.filter(c => !c.isBuiltIn);
  };

  const getPractitionerContexts = () => {
    return contexts.filter(c => c.isPractitionerContext);
  };

  // Get context-aware filtered items based on current context overlay
  const getContextFilteredItems = <T extends { id: string }>(
    items: T[],
    prioritizedIds: string[],
    hiddenIds: string[]
  ): { prioritized: T[]; normal: T[]; hidden: T[] } => {
    const prioritized = items.filter(item => prioritizedIds.includes(item.id));
    const hidden = items.filter(item => hiddenIds.includes(item.id));
    const normal = items.filter(item => 
      !prioritizedIds.includes(item.id) && !hiddenIds.includes(item.id)
    );
    return { prioritized, normal, hidden };
  };

  const addInsightToContext = (contextId: string, insight: string) => {
    const context = rawContexts.find(c => c.id === contextId);
    if (context) {
      updateContext(contextId, { 
        insights: [...context.insights, insight] 
      });
    }
  };

  const removeInsightFromContext = (contextId: string, insightIndex: number) => {
    const context = rawContexts.find(c => c.id === contextId);
    if (context) {
      updateContext(contextId, { 
        insights: context.insights.filter((_, i) => i !== insightIndex) 
      });
    }
  };

  const getContextHistory = (limit: number = 10) => {
    return activeState.contextHistory.slice(0, limit).map(h => ({
      context: contexts.find(c => c.id === h.contextId),
      timestamp: typeof h.timestamp === 'string' ? new Date(h.timestamp) : h.timestamp
    })).filter(h => h.context);
  };

  return { 
    contexts, 
    activeContext,
    activeState,
    setActiveContext,
    addContext, 
    updateContext,
    updateOverlay,
    deleteContext, 
    getByType,
    getBuiltInContexts,
    getCustomContexts,
    getPractitionerContexts,
    getContextFilteredItems,
    addInsightToContext,
    removeInsightFromContext,
    getContextHistory
  };
}

// ============================================
// INSIGHTS HOOK
// ============================================

export function useInsights() {
  const [rawInsights, setInsights] = useLocalStorage<Insight[]>("life-lab-insights", []);

  // Rehydrate dates
  const insights = rawInsights.map(i => ({
    ...i,
    date: typeof i.date === 'string' ? new Date(i.date) : i.date
  }));

  const addInsight = (data: Omit<Insight, "id" | "date" | "addedToOM">): string => {
    const newId = nanoid();
    const newInsight: Insight = {
      ...data,
      id: newId,
      date: new Date(),
      addedToOM: false,
    };
    setInsights((prev) => [newInsight, ...prev]);
    return newId;
  };

  const markAsAddedToOM = (sourceId: string, sectionId: string) => {
    // Mark by sourceId for insights that track external sources
    setInsights(rawInsights.map(i => 
      i.sourceId === sourceId ? { ...i, addedToOM: true, omSectionId: sectionId } : i
    ));
  };

  const markInsightByIdAsAddedToOM = (insightId: string, sectionId: string) => {
    setInsights(rawInsights.map(i => 
      i.id === insightId ? { ...i, addedToOM: true, omSectionId: sectionId } : i
    ));
  };

  const isSourceProcessed = (sourceId: string): boolean => {
    return rawInsights.some(i => i.sourceId === sourceId && i.addedToOM);
  };

  const getUnprocessedInsights = () => {
    return insights.filter(i => !i.addedToOM);
  };

  const deleteInsight = (id: string) => {
    setInsights(rawInsights.filter(i => i.id !== id));
  };

  return { insights, addInsight, markAsAddedToOM, markInsightByIdAsAddedToOM, isSourceProcessed, getUnprocessedInsights, deleteInsight };
}

// ============================================
// SETTINGS HOOK
// ============================================

export function useSettings() {
  const [theme, setTheme] = useLocalStorage<'calm' | 'dark' | 'high-contrast'>('life-lab-theme', 'calm');
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>('life-lab-sidebar-collapsed', false);

  const resetAllData = () => {
    if (confirm("Are you sure? This will delete ALL data permanently.")) {
      localStorage.removeItem("life-lab-manual");
      localStorage.removeItem("life-lab-cycles");
      localStorage.removeItem("life-lab-experiments");
      localStorage.removeItem("life-lab-body-factors");
      localStorage.removeItem("life-lab-protocols");
      localStorage.removeItem("life-lab-insights");
      localStorage.removeItem("life-lab-theme");
      window.location.reload();
    }
  };

  return { theme, setTheme, sidebarCollapsed, setSidebarCollapsed, resetAllData };
}

// ============================================
// WEEKLY REVIEW UTILITIES
// ============================================

export function useWeeklyReview() {
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { entries: bodyFactors } = useBodyFactors();

  const getWeeklyStats = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyCycles = cycles.filter(c => new Date(c.date) >= weekAgo);
    const weeklyExperiments = experiments.filter(e => e.startDate && new Date(e.startDate) >= weekAgo);

    // Most common triggers
    const triggerCounts: Record<string, number> = {};
    weeklyCycles.forEach(c => {
      const t = c.trigger || 'Unknown';
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
    const topTriggers = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // Most common states
    const stateCounts: Record<string, number> = {};
    weeklyCycles.forEach(c => {
      const s = c.state || 'Unknown';
      stateCounts[s] = (stateCounts[s] || 0) + 1;
    });
    const topStates = Object.entries(stateCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // Most used RESET actions
    const resetCounts: Record<string, number> = {};
    weeklyCycles.forEach(c => {
      const r = c.whatHelped || '';
      if (r) {
        resetCounts[r] = (resetCounts[r] || 0) + 1;
      }
    });
    const topResets = Object.entries(resetCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    // Insights from CLEAR
    const weeklyInsights = weeklyCycles
      .filter(c => c.insights)
      .map(c => ({ id: c.id, content: c.insights!, date: c.date }));

    // Completed experiments
    const completedExperiments = weeklyExperiments.filter(e => e.status === 'completed');

    return {
      cycleCount: weeklyCycles.length,
      topTriggers,
      topStates,
      topResets,
      weeklyInsights,
      completedExperiments,
      averageRecoveryTime: calculateAverageRecovery(weeklyCycles),
    };
  };

  return { getWeeklyStats };
}

// Helper function to parse recovery duration strings
function calculateAverageRecovery(cycles: Cycle[]): string {
  const durationsInMinutes: number[] = [];
  
  cycles.forEach(c => {
    if (c.recoveryDuration) {
      const hours = c.recoveryDuration.match(/(\d+)\s*h/i);
      const mins = c.recoveryDuration.match(/(\d+)\s*m/i);
      let total = 0;
      if (hours) total += parseInt(hours[1]) * 60;
      if (mins) total += parseInt(mins[1]);
      if (total > 0) durationsInMinutes.push(total);
    }
  });

  if (durationsInMinutes.length === 0) return "N/A";
  
  const avg = durationsInMinutes.reduce((a, b) => a + b, 0) / durationsInMinutes.length;
  const hours = Math.floor(avg / 60);
  const mins = Math.round(avg % 60);
  
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

// ============================================
// MONTHLY REVIEW UTILITIES
// ============================================

export function useMonthlyReview() {
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { entries: bodyFactors } = useBodyFactors();
  const { sections } = useManual();

  const getMonthlyStats = (year: number, month: number) => {
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59);

    const monthlyCycles = cycles.filter(c => {
      const d = new Date(c.date);
      return d >= startOfMonth && d <= endOfMonth;
    });

    const monthlyExperiments = experiments.filter(e => {
      if (!e.startDate) return false;
      const d = new Date(e.startDate);
      return d >= startOfMonth && d <= endOfMonth;
    });

    const monthlyBodyFactors = bodyFactors.filter(e => {
      const d = new Date(e.date);
      return d >= startOfMonth && d <= endOfMonth;
    });

    // Most common triggers
    const triggerCounts: Record<string, number> = {};
    monthlyCycles.forEach(c => {
      const t = c.trigger || 'Unknown';
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
    const topTriggers = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Most common states
    const stateCounts: Record<string, number> = {};
    monthlyCycles.forEach(c => {
      const s = c.state || 'Unknown';
      stateCounts[s] = (stateCounts[s] || 0) + 1;
    });
    const topStates = Object.entries(stateCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Most used RESET actions
    const resetCounts: Record<string, number> = {};
    monthlyCycles.forEach(c => {
      const r = c.whatHelped || '';
      if (r) {
        resetCounts[r] = (resetCounts[r] || 0) + 1;
      }
    });
    const topResets = Object.entries(resetCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Insights from CLEAR entries
    const monthlyInsights = monthlyCycles
      .filter(c => c.insights)
      .map(c => ({ id: c.id, content: c.insights!, date: c.date }));

    // Completed experiments
    const completedExperiments = monthlyExperiments.filter(e => e.status === 'completed');
    const experimentOutcomes = completedExperiments.map(e => ({
      id: e.id,
      hypothesis: e.hypothesis,
      results: e.results || '',
      insights: e.insights || '',
    }));

    return {
      cycleCount: monthlyCycles.length,
      topTriggers,
      topStates,
      topResets,
      monthlyInsights,
      completedExperiments: experimentOutcomes,
      averageRecoveryTime: calculateAverageRecovery(monthlyCycles),
      bodyFactorDays: monthlyBodyFactors.length,
    };
  };

  return { getMonthlyStats };
}

// ============================================
// CORRELATION ANALYSIS UTILITIES
// ============================================

export function useCorrelationAnalysis() {
  const { cycles } = useCycles();
  const { entries: bodyFactors } = useBodyFactors();

  const getCorrelations = () => {
    const insights: { type: string; description: string; strength: 'strong' | 'moderate' | 'weak' }[] = [];

    // Group cycles by date for correlation analysis
    const cyclesByDate: Record<string, Cycle[]> = {};
    cycles.forEach(c => {
      const dateStr = new Date(c.date).toDateString();
      if (!cyclesByDate[dateStr]) cyclesByDate[dateStr] = [];
      cyclesByDate[dateStr].push(c);
    });

    // Body factors by date
    const bodyFactorsByDate: Record<string, BodyFactorEntry> = {};
    bodyFactors.forEach(e => {
      const dateStr = new Date(e.date).toDateString();
      bodyFactorsByDate[dateStr] = e;
    });

    // Analyze sleep vs shutdowns
    let lowSleepShutdowns = 0;
    let highSleepShutdowns = 0;
    let lowSleepDays = 0;
    let highSleepDays = 0;

    Object.entries(bodyFactorsByDate).forEach(([dateStr, bf]) => {
      const shutdownCount = cyclesByDate[dateStr]?.length || 0;
      if (bf.sleep <= 2) {
        lowSleepDays++;
        lowSleepShutdowns += shutdownCount;
      } else if (bf.sleep >= 4) {
        highSleepDays++;
        highSleepShutdowns += shutdownCount;
      }
    });

    if (lowSleepDays > 0 && highSleepDays > 0) {
      const lowSleepRate = lowSleepShutdowns / lowSleepDays;
      const highSleepRate = highSleepShutdowns / highSleepDays;
      if (lowSleepRate > highSleepRate * 1.5) {
        insights.push({
          type: 'sleep',
          description: `Poor sleep days have ${Math.round(lowSleepRate / Math.max(highSleepRate, 0.1))}x more shutdowns than good sleep days`,
          strength: lowSleepRate > highSleepRate * 2 ? 'strong' : 'moderate',
        });
      }
    }

    // Analyze sensory load vs recovery time
    const highSensoryRecoveryTimes: number[] = [];
    const lowSensoryRecoveryTimes: number[] = [];

    cycles.forEach(c => {
      if (!c.recoveryDuration) return;
      const dateStr = new Date(c.date).toDateString();
      const bf = bodyFactorsByDate[dateStr];
      if (!bf) return;

      const recoveryMins = parseRecoveryToMinutes(c.recoveryDuration);
      if (recoveryMins === 0) return;

      if (bf.sensoryLoad >= 4) {
        highSensoryRecoveryTimes.push(recoveryMins);
      } else if (bf.sensoryLoad <= 2) {
        lowSensoryRecoveryTimes.push(recoveryMins);
      }
    });

    if (highSensoryRecoveryTimes.length > 0 && lowSensoryRecoveryTimes.length > 0) {
      const avgHighSensory = highSensoryRecoveryTimes.reduce((a, b) => a + b, 0) / highSensoryRecoveryTimes.length;
      const avgLowSensory = lowSensoryRecoveryTimes.reduce((a, b) => a + b, 0) / lowSensoryRecoveryTimes.length;
      if (avgHighSensory > avgLowSensory * 1.3) {
        insights.push({
          type: 'sensory',
          description: `High sensory load days have ${Math.round((avgHighSensory / avgLowSensory - 1) * 100)}% longer recovery times`,
          strength: avgHighSensory > avgLowSensory * 1.5 ? 'strong' : 'moderate',
        });
      }
    }

    // Analyze social load vs shutdown frequency
    let highSocialShutdowns = 0;
    let lowSocialShutdowns = 0;
    let highSocialDays = 0;
    let lowSocialDays = 0;

    Object.entries(bodyFactorsByDate).forEach(([dateStr, bf]) => {
      const shutdownCount = cyclesByDate[dateStr]?.length || 0;
      if (bf.socialLoad >= 4) {
        highSocialDays++;
        highSocialShutdowns += shutdownCount;
      } else if (bf.socialLoad <= 2) {
        lowSocialDays++;
        lowSocialShutdowns += shutdownCount;
      }
    });

    if (highSocialDays > 0 && lowSocialDays > 0) {
      const highSocialRate = highSocialShutdowns / highSocialDays;
      const lowSocialRate = lowSocialShutdowns / lowSocialDays;
      if (highSocialRate > lowSocialRate * 1.3) {
        insights.push({
          type: 'social',
          description: `High social load days correlate with ${Math.round((highSocialRate / Math.max(lowSocialRate, 0.1) - 1) * 100)}% more shutdowns`,
          strength: highSocialRate > lowSocialRate * 1.5 ? 'strong' : 'moderate',
        });
      }
    }

    // Analyze hydration vs shutdowns
    let lowHydrationShutdowns = 0;
    let goodHydrationShutdowns = 0;
    let lowHydrationDays = 0;
    let goodHydrationDays = 0;

    Object.entries(bodyFactorsByDate).forEach(([dateStr, bf]) => {
      const shutdownCount = cyclesByDate[dateStr]?.length || 0;
      if (bf.hydration <= 2) {
        lowHydrationDays++;
        lowHydrationShutdowns += shutdownCount;
      } else if (bf.hydration >= 4) {
        goodHydrationDays++;
        goodHydrationShutdowns += shutdownCount;
      }
    });

    if (lowHydrationDays > 0 && goodHydrationDays > 0) {
      const lowRate = lowHydrationShutdowns / lowHydrationDays;
      const goodRate = goodHydrationShutdowns / goodHydrationDays;
      if (lowRate > goodRate * 1.3) {
        insights.push({
          type: 'hydration',
          description: `Low hydration days have more shutdowns than well-hydrated days`,
          strength: lowRate > goodRate * 1.5 ? 'moderate' : 'weak',
        });
      }
    }

    return insights;
  };

  return { getCorrelations };
}

function parseRecoveryToMinutes(duration: string): number {
  const hours = duration.match(/(\d+)\s*h/i);
  const mins = duration.match(/(\d+)\s*m/i);
  let total = 0;
  if (hours) total += parseInt(hours[1]) * 60;
  if (mins) total += parseInt(mins[1]);
  return total;
}

// ============================================
// CAPACITY MAP UTILITIES
// ============================================

export function useCapacityMap() {
  const { cycles } = useCycles();
  const { entries: bodyFactors, getTodayEntry } = useBodyFactors();

  const getCapacityData = () => {
    const today = getTodayEntry();
    
    // Calculate baseline from last 7 days average
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentFactors = bodyFactors.filter(e => new Date(e.date) >= weekAgo);
    
    let baselineCapacity = 60; // Default baseline
    if (recentFactors.length > 0) {
      const avgScores = recentFactors.map(bf => 
        ((bf.sleep + bf.food + bf.hydration + (6 - bf.sensoryLoad) + (6 - bf.socialLoad)) / 25) * 100
      );
      baselineCapacity = Math.round(avgScores.reduce((a, b) => a + b, 0) / avgScores.length);
    }

    // Current capacity from today
    let currentCapacity = baselineCapacity;
    if (today) {
      currentCapacity = Math.round(
        ((today.sleep + today.food + today.hydration + (6 - today.sensoryLoad) + (6 - today.socialLoad)) / 25) * 100
      );
    }

    // Recent shutdowns affect load
    const todayStr = new Date().toDateString();
    const recentCycles = cycles.filter(c => {
      const daysDiff = (new Date().getTime() - new Date(c.date).getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 3;
    });
    const activeLoad = Math.min(recentCycles.length * 15, 45); // Each recent shutdown adds 15% load, max 45%

    // Recovery status based on time since last shutdown
    let recoveryStatus: 'recovering' | 'stable' | 'rested' = 'stable';
    if (cycles.length > 0) {
      const lastShutdown = cycles[0];
      const hoursSinceShutdown = (new Date().getTime() - new Date(lastShutdown.date).getTime()) / (1000 * 60 * 60);
      if (hoursSinceShutdown < 24) {
        recoveryStatus = 'recovering';
      } else if (hoursSinceShutdown > 72) {
        recoveryStatus = 'rested';
      }
    } else {
      recoveryStatus = 'rested';
    }

    // Get trend data for the last 14 days
    const trendData: { date: string; capacity: number; shutdowns: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      
      const bf = bodyFactors.find(e => new Date(e.date).toDateString() === dateStr);
      const dayShutdowns = cycles.filter(c => new Date(c.date).toDateString() === dateStr).length;
      
      let capacity = baselineCapacity;
      if (bf) {
        capacity = Math.round(
          ((bf.sleep + bf.food + bf.hydration + (6 - bf.sensoryLoad) + (6 - bf.socialLoad)) / 25) * 100
        );
      }
      
      trendData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        capacity,
        shutdowns: dayShutdowns,
      });
    }

    return {
      baseline: baselineCapacity,
      current: currentCapacity,
      activeLoad,
      available: Math.max(currentCapacity - activeLoad, 0),
      recoveryStatus,
      trendData,
    };
  };

  return { getCapacityData };
}

// ============================================
// PROTOCOL SUGGESTIONS UTILITIES
// ============================================

export function useProtocolSuggestions() {
  const { protocols } = useProtocols();
  const { cycles } = useCycles();
  const { getTodayEntry } = useBodyFactors();

  const getSuggestions = (trigger?: string, state?: string): Protocol[] => {
    const todayFactors = getTodayEntry();
    const suggestions: { protocol: Protocol; score: number }[] = [];

    protocols.forEach(protocol => {
      let score = 0;

      // Score based on past success (linked cycles)
      const linkedCount = protocol.linkedCycleIds?.length || 0;
      score += linkedCount * 2;

      // Score based on matching tags with trigger/state
      if (trigger) {
        const triggerLower = trigger.toLowerCase();
        if (protocol.tags.some(t => triggerLower.includes(t.toLowerCase()))) {
          score += 3;
        }
        if (protocol.title.toLowerCase().includes(triggerLower) || 
            protocol.content.toLowerCase().includes(triggerLower)) {
          score += 2;
        }
      }

      if (state) {
        const stateLower = state.toLowerCase();
        if (protocol.tags.some(t => stateLower.includes(t.toLowerCase()))) {
          score += 3;
        }
      }

      // Score based on body-factor context
      if (todayFactors) {
        // High sensory load -> suggest sensory protocols
        if (todayFactors.sensoryLoad >= 4 && protocol.category === 'sensory') {
          score += 2;
        }
        // Low sleep/hydration -> suggest grounding
        if ((todayFactors.sleep <= 2 || todayFactors.hydration <= 2) && protocol.category === 'grounding') {
          score += 2;
        }
      }

      // Category-based scoring for RESET context
      if (protocol.category === 'reset') {
        score += 1;
      }

      if (score > 0) {
        suggestions.push({ protocol, score });
      }
    });

    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(s => s.protocol);
  };

  return { getSuggestions };
}

// ============================================
// PATTERN MEMORY HOOK
// ============================================

export function usePatternMemory() {
  const { cycles } = useCycles();
  const { entries } = useBodyFactors();
  const { protocols } = useProtocols();

  const refreshPatterns = (): PatternMemory => {
    return analyzePatterns(cycles, entries, protocols);
  };

  const getMemory = (): PatternMemory => {
    return getPatternMemory();
  };

  return { refreshPatterns, getMemory };
}

// ============================================
// ADAPTIVE SUGGESTIONS HOOK
// ============================================

export function useAdaptiveSuggestions() {
  const { cycles } = useCycles();
  const { entries } = useBodyFactors();
  const { protocols } = useProtocols();
  const { experiments } = useExperiments();
  const { refreshPatterns } = usePatternMemory();

  const getDashboardSuggestions = (): Suggestion[] => {
    const memory = refreshPatterns();
    return generateDashboardSuggestions(cycles, entries, protocols, memory);
  };

  const getStateForecast = (): StateForecast => {
    const memory = getPatternMemory();
    return generateStateForecast(entries, cycles, memory);
  };

  const getOMUpdateSuggestions = (): Suggestion[] => {
    const memory = getPatternMemory();
    return generateOMUpdateSuggestions(cycles, memory);
  };

  const getExperimentSuggestions = (): Suggestion[] => {
    const memory = getPatternMemory();
    return generateExperimentSuggestions(experiments, cycles, memory);
  };

  return { 
    getDashboardSuggestions, 
    getStateForecast,
    getOMUpdateSuggestions,
    getExperimentSuggestions,
  };
}

// ============================================
// PRACTITIONER MODE HOOK (v7)
// ============================================

export function usePractitionerMode() {
  const [isPractitionerMode, setIsPractitionerMode] = useLocalStorage<boolean>(
    "life-lab-practitioner-mode", 
    false
  );
  
  const togglePractitionerMode = () => {
    setIsPractitionerMode(!isPractitionerMode);
  };

  return { isPractitionerMode, setIsPractitionerMode, togglePractitionerMode };
}

// ============================================
// CLIENT PROFILES SYSTEM (v7)
// ============================================

export interface ClientProfile {
  id: string;
  name: string;
  createdAt: string;
  lastAccessed: string;
  notes?: string;
  color?: string;
}

export interface SessionNote {
  id: string;
  profileId: string;
  date: string;
  content: string;
}

const PROFILE_COLORS = [
  "#3B82F6", // blue
  "#10B981", // emerald
  "#8B5CF6", // violet
  "#F59E0B", // amber
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#84CC16", // lime
  "#F97316", // orange
];

export function useClientProfiles() {
  const [profiles, setProfiles] = useLocalStorage<ClientProfile[]>("life-lab-profiles", []);
  const [activeProfileId, setActiveProfileId] = useLocalStorage<string | null>("life-lab-active-profile", null);
  const [sessionNotes, setSessionNotes] = useLocalStorage<SessionNote[]>("life-lab-session-notes", []);

  const addProfile = (name: string, notes?: string) => {
    const colorIndex = profiles.length % PROFILE_COLORS.length;
    const newProfile: ClientProfile = {
      id: nanoid(),
      name,
      createdAt: new Date().toISOString(),
      lastAccessed: new Date().toISOString(),
      notes,
      color: PROFILE_COLORS[colorIndex],
    };
    setProfiles([...profiles, newProfile]);
    return newProfile.id;
  };

  const updateProfile = (id: string, updates: Partial<ClientProfile>) => {
    setProfiles(profiles.map(p => 
      p.id === id ? { ...p, ...updates, lastAccessed: new Date().toISOString() } : p
    ));
  };

  const deleteProfile = (id: string) => {
    setProfiles(profiles.filter(p => p.id !== id));
    // Also delete associated data
    deleteProfileData(id);
    if (activeProfileId === id) {
      setActiveProfileId(null);
    }
  };

  const selectProfile = (id: string | null) => {
    if (id) {
      updateProfile(id, { lastAccessed: new Date().toISOString() });
    }
    setActiveProfileId(id);
  };

  const getActiveProfile = () => {
    return profiles.find(p => p.id === activeProfileId) || null;
  };

  // Session notes for profiles
  const addSessionNote = (profileId: string, content: string) => {
    const note: SessionNote = {
      id: nanoid(),
      profileId,
      date: new Date().toISOString(),
      content,
    };
    setSessionNotes([note, ...sessionNotes]);
    return note.id;
  };

  const getSessionNotes = (profileId: string) => {
    return sessionNotes.filter(n => n.profileId === profileId);
  };

  const updateSessionNote = (noteId: string, content: string) => {
    setSessionNotes(sessionNotes.map(n =>
      n.id === noteId ? { ...n, content } : n
    ));
  };

  const deleteSessionNote = (noteId: string) => {
    setSessionNotes(sessionNotes.filter(n => n.id !== noteId));
  };

  // Delete all data associated with a profile
  const deleteProfileData = (profileId: string) => {
    // Remove session notes
    setSessionNotes(sessionNotes.filter(n => n.profileId !== profileId));
    
    // Remove profile-specific localStorage data
    const profileKeys = [
      `life-lab-profile-${profileId}-manual`,
      `life-lab-profile-${profileId}-cycles`,
      `life-lab-profile-${profileId}-experiments`,
      `life-lab-profile-${profileId}-body-factors`,
      `life-lab-profile-${profileId}-protocols`,
      `life-lab-profile-${profileId}-insights`,
    ];
    profileKeys.forEach(key => localStorage.removeItem(key));
  };

  return {
    profiles,
    activeProfileId,
    addProfile,
    updateProfile,
    deleteProfile,
    selectProfile,
    getActiveProfile,
    addSessionNote,
    getSessionNotes,
    updateSessionNote,
    deleteSessionNote,
  };
}

// Profile-scoped data hooks (v7)
// These allow storing data per-profile instead of globally

export function useProfileManual(profileId: string | null) {
  const storageKey = profileId ? `life-lab-profile-${profileId}-manual` : 'life-lab-manual';
  const [sections, setSections] = useLocalStorage<ManualSection[]>(storageKey, DEFAULT_MANUAL_SECTIONS);

  const addSection = (title: string, content: string) => {
    const newSection: ManualSection = {
      id: nanoid(),
      title,
      content,
      order: sections.length,
      isCustom: true,
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (id: string, updates: Partial<ManualSection>) => {
    setSections(sections.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
  };

  return { sections, addSection, updateSection, deleteSection };
}

export function useProfileCycles(profileId: string | null) {
  const storageKey = profileId ? `life-lab-profile-${profileId}-cycles` : 'life-lab-cycles';
  const [rawCycles, setCycles] = useLocalStorage<Cycle[]>(storageKey, []);
  
  const cycles = rawCycles.map(c => ({
    ...c,
    date: typeof c.date === 'string' ? new Date(c.date) : c.date
  }));

  const addCycle = (cycleData: Omit<Cycle, "id" | "date">) => {
    const newCycle: Cycle = {
      ...cycleData,
      id: nanoid(),
      date: new Date(),
    };
    setCycles((prev) => [newCycle, ...prev]);
    return newCycle.id;
  };

  return { cycles, addCycle };
}

export function useProfileProtocols(profileId: string | null) {
  const storageKey = profileId ? `life-lab-profile-${profileId}-protocols` : 'life-lab-protocols';
  const [protocols, setProtocols] = useLocalStorage<Protocol[]>(storageKey, DEFAULT_PROTOCOLS);
  
  return { protocols, setProtocols };
}

export function useProfileExperiments(profileId: string | null) {
  const storageKey = profileId ? `life-lab-profile-${profileId}-experiments` : 'life-lab-experiments';
  const [experiments, setExperiments] = useLocalStorage<Experiment[]>(storageKey, []);
  
  return { experiments, setExperiments };
}

// ============================================
// SUBSCRIPTION TIER SYSTEM (v8)
// ============================================

export type SubscriptionTier = 'free' | 'core' | 'premium' | 'practitioner';

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  startedAt: string;
  expiresAt?: string;
  isTrialing?: boolean;
  trialEndsAt?: string;
}

// Feature definitions with tier requirements
export type FeatureId = 
  | 'operating_manual'
  | 'cycle_logging'
  | 'basic_protocols'
  | 'body_factors'
  | 'timeline'
  | 'history'
  | 'experiments'
  | 'pattern_analysis'
  | 'weekly_review'
  | 'monthly_reflection'
  | 'insight_generator'
  | 'om_auto_update'
  | 'shutdown_calendar'
  | 'capacity_map'
  | 'custom_dashboard'
  | 'advanced_protocols'
  | 'data_export'
  | 'practitioner_mode'
  | 'client_profiles'
  | 'session_views'
  | 'unlimited_profiles';

// Tier information for display
export const TIER_INFO: Record<SubscriptionTier, {
  name: string;
  description: string;
  color: string;
  features: string[];
  price?: string;
}> = {
  free: {
    name: 'Free',
    description: 'Basic self-regulation tools',
    color: '#6B7280',
    features: [
      'Operating Manual (3 sections)',
      'Cycle logging (TRACE/RESET/CLEAR)',
      'Basic protocols (5 included)',
      'Body factors tracking',
      'Timeline view',
      'History view',
    ],
  },
  core: {
    name: 'Core',
    description: 'Enhanced insights and tracking',
    color: '#3B82F6',
    price: '$5/month',
    features: [
      'Everything in Free',
      'Unlimited Operating Manual sections',
      'Experiments tracker',
      'Pattern analysis',
      'Weekly review',
      'Shutdown calendar',
      'Unlimited protocols',
    ],
  },
  premium: {
    name: 'Premium',
    description: 'Full toolkit for deep self-work',
    color: '#8B5CF6',
    price: '$12/month',
    features: [
      'Everything in Core',
      'Monthly reflection',
      'Insight generator',
      'OM auto-update suggestions',
      'Capacity map',
      'Custom dashboard widgets',
      'Data export',
    ],
  },
  practitioner: {
    name: 'Practitioner',
    description: 'For coaches, therapists, and support workers',
    color: '#10B981',
    price: '$25/month',
    features: [
      'Everything in Premium',
      'Practitioner mode',
      'Client profiles (unlimited)',
      'Session views',
      'Session notes',
      'Export session summaries',
    ],
  },
};

// Feature to minimum tier mapping
const FEATURE_TIERS: Record<FeatureId, SubscriptionTier> = {
  operating_manual: 'free',
  cycle_logging: 'free',
  basic_protocols: 'free',
  body_factors: 'free',
  timeline: 'free',
  history: 'free',
  experiments: 'core',
  pattern_analysis: 'core',
  weekly_review: 'core',
  shutdown_calendar: 'core',
  advanced_protocols: 'core',
  monthly_reflection: 'premium',
  insight_generator: 'premium',
  om_auto_update: 'premium',
  capacity_map: 'premium',
  custom_dashboard: 'premium',
  data_export: 'premium',
  practitioner_mode: 'practitioner',
  client_profiles: 'practitioner',
  session_views: 'practitioner',
  unlimited_profiles: 'practitioner',
};

// Tier hierarchy for comparison
const TIER_ORDER: SubscriptionTier[] = ['free', 'core', 'premium', 'practitioner'];

export function getTierLevel(tier: SubscriptionTier): number {
  return TIER_ORDER.indexOf(tier);
}

export function hasAccess(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return getTierLevel(userTier) >= getTierLevel(requiredTier);
}

export function canAccessFeature(userTier: SubscriptionTier, featureId: FeatureId): boolean {
  const requiredTier = FEATURE_TIERS[featureId];
  return hasAccess(userTier, requiredTier);
}

export function getRequiredTier(featureId: FeatureId): SubscriptionTier {
  return FEATURE_TIERS[featureId];
}

// Unlock messages for gated features (calm, ND-friendly)
export const UNLOCK_MESSAGES: Record<FeatureId, {
  title: string;
  description: string;
  benefit: string;
}> = {
  operating_manual: {
    title: 'Operating Manual',
    description: 'Your personal guidebook for self-regulation',
    benefit: 'Build a reference for what works for you',
  },
  cycle_logging: {
    title: 'Cycle Logging',
    description: 'Track your TRACE → RESET → CLEAR cycles',
    benefit: 'Understand your patterns over time',
  },
  basic_protocols: {
    title: 'Basic Protocols',
    description: 'A starter library of reset strategies',
    benefit: 'Quick access to grounding techniques',
  },
  body_factors: {
    title: 'Body Factors',
    description: 'Track sleep, food, and sensory load',
    benefit: 'Spot physical contributors to dysregulation',
  },
  timeline: {
    title: 'Timeline',
    description: 'Visual history of your cycles',
    benefit: 'See your journey at a glance',
  },
  history: {
    title: 'History',
    description: 'Searchable log of past entries',
    benefit: 'Learn from what you\'ve captured',
  },
  experiments: {
    title: 'Experiments',
    description: 'Test new strategies systematically',
    benefit: 'Find what really works through structured trials',
  },
  pattern_analysis: {
    title: 'Pattern Analysis',
    description: 'Automatic detection of recurring triggers',
    benefit: 'Let the app find patterns you might miss',
  },
  weekly_review: {
    title: 'Weekly Review',
    description: 'Guided reflection on the past week',
    benefit: 'Build a regular practice of learning',
  },
  shutdown_calendar: {
    title: 'Shutdown Calendar',
    description: 'Calendar view of your cycles',
    benefit: 'Spot weekly and seasonal patterns',
  },
  advanced_protocols: {
    title: 'Advanced Protocols',
    description: 'Unlimited custom protocols',
    benefit: 'Build your personal toolkit without limits',
  },
  monthly_reflection: {
    title: 'Monthly Reflection',
    description: 'Deeper monthly insights and trends',
    benefit: 'See the bigger picture of your progress',
  },
  insight_generator: {
    title: 'Insight Generator',
    description: 'AI-style pattern insights',
    benefit: 'Surface hidden connections in your data',
  },
  om_auto_update: {
    title: 'OM Auto-Update',
    description: 'Suggested additions to your Operating Manual',
    benefit: 'Keep your manual fresh with new learnings',
  },
  capacity_map: {
    title: 'Capacity Map',
    description: 'Visual overview of energy patterns',
    benefit: 'Plan around your natural rhythms',
  },
  custom_dashboard: {
    title: 'Custom Dashboard',
    description: 'Personalize your home screen with widgets',
    benefit: 'See exactly what matters to you',
  },
  data_export: {
    title: 'Data Export',
    description: 'Download your data as files',
    benefit: 'Keep backups and share with supporters',
  },
  practitioner_mode: {
    title: 'Practitioner Mode',
    description: 'Tools for supporting others',
    benefit: 'Manage multiple profiles professionally',
  },
  client_profiles: {
    title: 'Client Profiles',
    description: 'Create isolated profiles for each person',
    benefit: 'Keep everyone\'s data separate and private',
  },
  session_views: {
    title: 'Session Views',
    description: 'Focused view for working with one person',
    benefit: 'See patterns and notes for each session',
  },
  unlimited_profiles: {
    title: 'Unlimited Profiles',
    description: 'No limit on the number of profiles',
    benefit: 'Scale your practice without constraints',
  },
};

// Default subscription for new users
const DEFAULT_SUBSCRIPTION: SubscriptionInfo = {
  tier: 'free',
  startedAt: new Date().toISOString(),
};

export function useSubscription() {
  const [subscription, setSubscription] = useLocalStorage<SubscriptionInfo>(
    'life-lab-subscription',
    DEFAULT_SUBSCRIPTION
  );

  const currentTier = subscription.tier;
  
  const isTrialing = subscription.isTrialing && 
    subscription.trialEndsAt && 
    new Date(subscription.trialEndsAt) > new Date();

  const canAccess = (featureId: FeatureId): boolean => {
    return canAccessFeature(currentTier, featureId);
  };

  const getRequiredTierForFeature = (featureId: FeatureId): SubscriptionTier => {
    return getRequiredTier(featureId);
  };

  const upgradeTier = (newTier: SubscriptionTier) => {
    setSubscription({
      ...subscription,
      tier: newTier,
      startedAt: new Date().toISOString(),
      isTrialing: false,
      trialEndsAt: undefined,
    });
  };

  const startTrial = (tier: SubscriptionTier, daysLength: number = 14) => {
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + daysLength);
    setSubscription({
      tier,
      startedAt: new Date().toISOString(),
      isTrialing: true,
      trialEndsAt: trialEnd.toISOString(),
    });
  };

  const cancelSubscription = () => {
    setSubscription({
      tier: 'free',
      startedAt: new Date().toISOString(),
    });
  };

  const getTierInfo = () => TIER_INFO[currentTier];

  const getNextTier = (): SubscriptionTier | null => {
    const currentIndex = TIER_ORDER.indexOf(currentTier);
    if (currentIndex < TIER_ORDER.length - 1) {
      return TIER_ORDER[currentIndex + 1];
    }
    return null;
  };

  return {
    subscription,
    currentTier,
    isTrialing,
    canAccess,
    getRequiredTierForFeature,
    upgradeTier,
    startTrial,
    cancelSubscription,
    getTierInfo,
    getNextTier,
    setSubscription,
    tierInfo: TIER_INFO,
  };
}

// ============================================
// TEMPLATES HOOK
// ============================================

export function useTemplates() {
  const [rawTemplates, setTemplates] = useLocalStorage<Template[]>("life-lab-templates", DEFAULT_TEMPLATES);

  const templates = rawTemplates.map(t => ({
    ...t,
    createdAt: typeof t.createdAt === 'string' ? new Date(t.createdAt) : t.createdAt,
    updatedAt: t.updatedAt ? (typeof t.updatedAt === 'string' ? new Date(t.updatedAt) : t.updatedAt) : undefined,
  }));

  const addTemplate = (data: Omit<Template, 'id' | 'createdAt' | 'isBuiltIn'>) => {
    const newTemplate: Template = {
      ...data,
      id: nanoid(),
      isBuiltIn: false,
      createdAt: new Date(),
    };
    setTemplates([...rawTemplates, newTemplate]);
    return newTemplate.id;
  };

  const updateTemplate = (id: string, updates: Partial<Template>) => {
    setTemplates(rawTemplates.map(t => 
      t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
    ));
  };

  const deleteTemplate = (id: string) => {
    const template = rawTemplates.find(t => t.id === id);
    if (template?.isBuiltIn) return; // Don't delete built-in templates
    setTemplates(rawTemplates.filter(t => t.id !== id));
  };

  const cloneTemplate = (id: string, newName: string) => {
    const original = rawTemplates.find(t => t.id === id);
    if (!original) return null;
    
    const cloned: Template = {
      ...original,
      id: nanoid(),
      name: newName,
      isBuiltIn: false,
      createdAt: new Date(),
    };
    setTemplates([...rawTemplates, cloned]);
    return cloned.id;
  };

  const getTemplatesByType = (type: TemplateType) => {
    return templates.filter(t => t.type === type);
  };

  return {
    templates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    cloneTemplate,
    getTemplatesByType,
  };
}

// ============================================
// PROTOCOL PACKS HOOK
// ============================================

export function useProtocolPacks() {
  const [rawPacks, setPacks] = useLocalStorage<ProtocolPack[]>("life-lab-protocol-packs", DEFAULT_PROTOCOL_PACKS);

  const packs = rawPacks.map(p => ({
    ...p,
    createdAt: typeof p.createdAt === 'string' ? new Date(p.createdAt) : p.createdAt,
    updatedAt: p.updatedAt ? (typeof p.updatedAt === 'string' ? new Date(p.updatedAt) : p.updatedAt) : undefined,
    protocols: p.protocols.map(proto => ({
      ...proto,
      createdAt: typeof proto.createdAt === 'string' ? new Date(proto.createdAt) : proto.createdAt,
    })),
  }));

  const enabledPacks = packs.filter(p => p.isEnabled);
  
  // Get all protocols from enabled packs (for use in Protocol Library)
  const enabledPackProtocols = enabledPacks.flatMap(p => p.protocols);

  const addPack = (data: Omit<ProtocolPack, 'id' | 'createdAt' | 'isBuiltIn' | 'isEditable'>) => {
    const newPack: ProtocolPack = {
      ...data,
      id: nanoid(),
      isBuiltIn: false,
      isEditable: true,
      createdAt: new Date(),
    };
    setPacks([...rawPacks, newPack]);
    return newPack.id;
  };

  const updatePack = (id: string, updates: Partial<ProtocolPack>) => {
    setPacks(rawPacks.map(p => 
      p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
    ));
  };

  const deletePack = (id: string) => {
    const pack = rawPacks.find(p => p.id === id);
    if (pack?.isBuiltIn) return; // Don't delete built-in packs
    setPacks(rawPacks.filter(p => p.id !== id));
  };

  const togglePack = (id: string) => {
    setPacks(rawPacks.map(p => 
      p.id === id ? { ...p, isEnabled: !p.isEnabled } : p
    ));
  };

  const clonePack = (id: string, newName: string) => {
    const original = rawPacks.find(p => p.id === id);
    if (!original) return null;
    
    const cloned: ProtocolPack = {
      ...original,
      id: nanoid(),
      name: newName,
      isBuiltIn: false,
      isEditable: true,
      sourcePackId: original.id,
      protocols: original.protocols.map(proto => ({
        ...proto,
        id: nanoid(), // Give each protocol a new ID
      })),
      createdAt: new Date(),
    };
    setPacks([...rawPacks, cloned]);
    return cloned.id;
  };

  const addProtocolToPack = (packId: string, protocol: Omit<Protocol, 'id' | 'createdAt'>) => {
    const pack = rawPacks.find(p => p.id === packId);
    if (!pack || !pack.isEditable) return;
    
    const newProtocol: Protocol = {
      ...protocol,
      id: nanoid(),
      createdAt: new Date(),
    };
    
    updatePack(packId, {
      protocols: [...pack.protocols, newProtocol],
    });
    return newProtocol.id;
  };

  const removeProtocolFromPack = (packId: string, protocolId: string) => {
    const pack = rawPacks.find(p => p.id === packId);
    if (!pack || !pack.isEditable) return;
    
    updatePack(packId, {
      protocols: pack.protocols.filter(p => p.id !== protocolId),
    });
  };

  const updateProtocolInPack = (packId: string, protocolId: string, updates: Partial<Protocol>) => {
    const pack = rawPacks.find(p => p.id === packId);
    if (!pack || !pack.isEditable) return;
    
    updatePack(packId, {
      protocols: pack.protocols.map(p => 
        p.id === protocolId ? { ...p, ...updates } : p
      ),
    });
  };

  // Export a pack as JSON
  const exportPack = (id: string): string | null => {
    const pack = packs.find(p => p.id === id);
    if (!pack) return null;
    
    const exportData = {
      ...pack,
      id: undefined, // Remove ID for clean export
      isBuiltIn: false,
      isEditable: true,
      exportedAt: new Date().toISOString(),
      exportVersion: '1.0',
    };
    
    return JSON.stringify(exportData, null, 2);
  };
  
  // Import a pack from JSON
  const importPack = (jsonString: string): { success: boolean; packId?: string; error?: string } => {
    try {
      const data = JSON.parse(jsonString);
      
      // Validate required fields
      if (!data.name || !data.description || !data.protocols) {
        return { success: false, error: 'Invalid pack format: missing required fields' };
      }
      
      // Create new pack from imported data
      const newPack: ProtocolPack = {
        id: nanoid(),
        name: data.name,
        description: data.description,
        author: data.author || 'Unknown',
        version: data.version || '1.0',
        category: data.category || 'custom',
        protocols: (data.protocols || []).map((p: any) => ({
          id: nanoid(),
          title: p.title || 'Untitled',
          category: p.category || 'reset',
          content: p.content || '',
          tags: p.tags || [],
          linkedCycleIds: [],
          createdAt: new Date(),
        })),
        tags: data.tags || [],
        isEnabled: false,
        isBuiltIn: false,
        isEditable: true,
        isPractitionerPack: data.isPractitionerPack || false,
        license: data.license || 'free',
        createdAt: new Date(),
        sourcePackId: data.sourcePackId,
      };
      
      setPacks([...rawPacks, newPack]);
      return { success: true, packId: newPack.id };
    } catch (e) {
      return { success: false, error: 'Failed to parse JSON' };
    }
  };
  
  // Get packs filtered by category
  const getPacksByCategory = (category: PackCategory) => {
    return packs.filter(p => p.category === category);
  };
  
  // Get practitioner packs
  const practitionerPacks = packs.filter(p => p.isPractitionerPack);

  return {
    packs,
    enabledPacks,
    enabledPackProtocols,
    practitionerPacks,
    addPack,
    updatePack,
    deletePack,
    togglePack,
    clonePack,
    addProtocolToPack,
    removeProtocolFromPack,
    updateProtocolInPack,
    exportPack,
    importPack,
    getPacksByCategory,
  };
}
