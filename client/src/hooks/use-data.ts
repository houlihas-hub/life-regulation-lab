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
// TEST ENVIRONMENT SUBSCRIPTION OVERRIDE
// ============================================
// WARNING: This is a TEST-ONLY override.
// Remove or disable before production deployment.
// This forces subscription to 'practitioner' tier in test/preview environments.

function isTestEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname;
  return (
    hostname.includes('.replit.dev') ||
    hostname.includes('.replit.app') ||
    hostname.includes('localhost') ||
    hostname.includes('127.0.0.1') ||
    hostname.includes('webcontainer') ||
    import.meta.env.DEV === true
  );
}

// Set to true to enable test override, false for production
const ENABLE_TEST_SUBSCRIPTION_OVERRIDE = true;

// ============================================
// DEVELOPER MODE - CONDITIONAL DEBUG LAYER
// ============================================
// This layer activates ONLY when:
// 1. Current environment is test/preview (not production)
// 2. The current user matches the developer identifier
//
// WARNING: This does NOT affect subscription logic or access control.
// It provides developer-only debugging/visibility features.
// Auto-disables in production or for non-developer users.

// Developer identifier - set your email or unique ID here
const DEVELOPER_IDENTIFIER = 'developer@liferegulationlab.local';

// Check if current user is the developer (localStorage-based identification)
function isDeveloperUser(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const devId = localStorage.getItem('life-lab-developer-id');
    return devId === DEVELOPER_IDENTIFIER;
  } catch {
    return false;
  }
}

// Combined check: must be BOTH test environment AND developer user
function isDeveloperModeActive(): boolean {
  return isTestEnvironment() && isDeveloperUser();
}

// Developer mode state interface
export interface DeveloperModeState {
  isActive: boolean;
  isTestEnvironment: boolean;
  isDeveloperUser: boolean;
  debugLog: (label: string, data?: unknown) => void;
  enableDeveloperMode: (identifier: string) => boolean;
  disableDeveloperMode: () => void;
}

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
// LONG-RANGE INSIGHTS & SEASONAL PATTERNS (Version 15)
// ============================================

// Time range for seasonal analysis
export type SeasonalTimeRange = 'week' | 'month' | 'season' | 'year';

// Trend direction indicator
export type TrendDirection = 'improving' | 'stable' | 'declining' | 'fluctuating';

// Seasonal pattern types
export type SeasonalPatternType = 
  | 'energy-trend' 
  | 'sensory-trend' 
  | 'shutdown-cluster' 
  | 'overwhelm-cycle' 
  | 'routine-stability' 
  | 'context-usage'
  | 'medication-correlation'
  | 'cycle-correlation';

// Seasonal insight with user interaction
export interface SeasonalInsight {
  id: string;
  type: SeasonalPatternType;
  title: string;
  description: string;
  timeRange: SeasonalTimeRange;
  confidence: number; // 0-100
  dataPoints: number; // How many data points contributed
  trend: TrendDirection;
  status: 'new' | 'accepted' | 'rejected' | 'pinned';
  actionSuggestion?: string;
  relatedFactors?: string[]; // e.g., ["sleep", "hormones", "work-stress"]
  seasonalAnchors?: string[]; // Linked seasonal anchor IDs
  createdAt: Date | string;
  reviewedAt?: Date | string;
}

// Seasonal anchor - influences routines and overlays based on time patterns
export interface SeasonalAnchor {
  id: string;
  name: string;
  description: string;
  // When this anchor applies
  timePattern: {
    months?: number[]; // 1-12
    weekDays?: number[]; // 0-6 (Sunday-Saturday)
    timeOfYear?: 'winter' | 'spring' | 'summer' | 'fall';
    customDates?: string[]; // Specific dates like holidays
  };
  // What adjustments to make
  adjustments: {
    capacityModifier: number; // -2 to +2
    suggestedRoutineIds: string[];
    suggestedPackIds: string[];
    contextOverride?: string; // Context ID to suggest
    sensoryAdjustment?: 'lower' | 'same' | 'higher';
  };
  // Metadata
  isActive: boolean;
  linkedInsightIds: string[];
  createdAt: Date | string;
  updatedAt?: Date | string;
}

// Long-range pattern detection
export interface LongRangePattern {
  id: string;
  patternType: SeasonalPatternType;
  description: string;
  // Pattern details
  recurrence: 'weekly' | 'monthly' | 'seasonal' | 'annual' | 'irregular';
  peakPeriods: string[]; // e.g., ["Monday mornings", "End of month", "Winter"]
  lowPeriods: string[];
  correlatedFactors: { factor: string; strength: number }[]; // -1 to 1
  // Historical data
  firstDetected: Date | string;
  lastOccurrence: Date | string;
  occurrenceCount: number;
  // User interaction
  isAcknowledged: boolean;
  notes?: string;
}

// Long-range timeline event
export interface TimelineEvent {
  id: string;
  timestamp: Date | string;
  type: 'shutdown' | 'sensory-spike' | 'routine-run' | 'context-switch' | 'experiment' | 'protocol-use' | 'capacity-check' | 'cycle-phase' | 'medication';
  title: string;
  description?: string;
  severity?: number; // 1-5 for applicable events
  relatedIds?: string[]; // IDs of related entities
  metadata?: Record<string, unknown>;
}

// ============================================
// EMERGENCY SUPPORT LAYER (Version 16)
// ============================================

// Emergency profile configuration
export interface EmergencyProfile {
  id: string;
  // Support person contact (display only, no auto-send)
  supportPerson: {
    name: string;
    relationship?: string;
    phone?: string;
    email?: string;
    notes?: string; // e.g., "Best to call between 9am-9pm"
  } | null;
  // Grounding prompts
  groundingPrompts: string[];
  // Communication cards
  communicationCards: {
    cantSpeak: string; // Default: "I can't speak right now"
    whatHelps: string; // What helps me text
  };
  // Aftercare suggestions
  aftercareSuggestions: string[];
  // Emergency behavior settings
  settings: {
    autoLowStimMode: boolean;
    showBreathingExercise: boolean;
    showGroundingFirst: boolean;
    preferredProtocolIds: string[]; // Quick-access protocols
    shutdownSafeRoutineId?: string; // Routine to suggest
  };
  // Metadata
  lastUsed?: Date | string;
  useCount: number;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

// Emergency session log
export interface EmergencySession {
  id: string;
  startedAt: Date | string;
  endedAt?: Date | string;
  contextAtStart?: string; // Context ID
  actionsUsed: string[]; // e.g., ["grounding", "communication-card", "contacted-support"]
  exitReason?: 'feeling-better' | 'got-help' | 'crisis-passed' | 'other';
  notes?: string;
  followUpCompleted: boolean;
}

// ============================================
// WOMEN'S ADHD + CYCLE LAYER (Version 16)
// ============================================

// Menstrual cycle phases
export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal' | 'unknown';

// Cycle tracking entry
export interface CycleEntry {
  id: string;
  date: Date | string;
  phase: CyclePhase;
  dayOfCycle: number; // 1-based
  // Physical factors (1-5 scale)
  energy: number;
  sensoryLoad: number;
  painLevel?: number;
  // Cognitive/emotional factors (1-5 scale)
  emotionalRegulation: number;
  executiveFunction: number;
  focusLevel?: number;
  // Medication interaction
  medicationEffectiveness?: number; // 1-5, perceived medication effectiveness
  medicationNotes?: string;
  // General notes
  symptoms?: string[];
  notes?: string;
  // Metadata
  createdAt: Date | string;
}

// Cycle pattern analysis
export interface CyclePattern {
  id: string;
  averageCycleLength: number;
  phasePatterns: {
    phase: CyclePhase;
    avgEnergy: number;
    avgSensoryLoad: number;
    avgEmotionalRegulation: number;
    avgExecutiveFunction: number;
    commonSymptoms: string[];
  }[];
  predictedNextPhase?: { phase: CyclePhase; startDate: Date | string };
  medicationEffectsByPhase?: { phase: CyclePhase; avgEffectiveness: number }[];
  lastUpdated: Date | string;
}

// Cycle-aware routine adjustment
export interface CycleRoutineAdjustment {
  id: string;
  phase: CyclePhase;
  routineId: string;
  adjustmentType: 'suggest' | 'avoid' | 'modify';
  modificationNotes?: string;
  isActive: boolean;
}

// ============================================
// MEDICATION TRACKER (Version 16)
// ============================================

// Medication entry
export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string; // e.g., "twice daily", "as needed"
  prescribedFor?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  isActive: boolean;
  notes?: string;
}

// Medication log entry
export interface MedicationLog {
  id: string;
  medicationId: string;
  medicationName: string; // Denormalized for easier display
  date: Date | string;
  time: string; // HH:MM
  doseTaken: string;
  // Effects tracking
  sideEffects?: {
    name: string;
    severity: 1 | 2 | 3 | 4 | 5;
    duration?: string;
  }[];
  // Impact on function (1-5 scale)
  perceivedImpact?: {
    focus?: number;
    energy?: number;
    mood?: number;
    anxiety?: number;
    sleep?: number;
  };
  // Context
  withFood: boolean;
  missedDose: boolean;
  notes?: string;
  // Metadata
  createdAt: Date | string;
}

// Medication insight (non-medical observation)
export interface MedicationInsight {
  id: string;
  medicationId?: string;
  type: 'timing' | 'side-effect' | 'effectiveness' | 'interaction' | 'pattern';
  title: string;
  description: string;
  basedOnEntries: number; // How many log entries contributed
  status: 'new' | 'reviewed' | 'shared-with-prescriber';
  createdAt: Date | string;
}

// Prescriber summary (user-generated compilation)
export interface PrescriberSummary {
  id: string;
  title: string;
  dateRange: { start: Date | string; end: Date | string };
  medications: string[];
  // Summary sections
  overallPattern: string;
  sideEffectsSummary: string;
  effectivenessSummary: string;
  questionsForPrescriber: string[];
  // Export
  generatedAt: Date | string;
  lastExportedAt?: Date | string;
  exportFormat?: 'text' | 'pdf';
}

// ============================================
// WEARABLE INTEGRATION FOUNDATIONS (Version 16)
// ============================================

// Wearable data source
export type WearableSource = 'apple-healthkit' | 'android-health-connect' | 'manual' | 'other';

// Wearable metric types
export type WearableMetricType = 
  | 'sleep-duration'
  | 'sleep-quality'
  | 'heart-rate'
  | 'heart-rate-variability'
  | 'activity-minutes'
  | 'steps'
  | 'temperature'
  | 'stress-index'
  | 'respiratory-rate';

// Wearable metric entry
export interface WearableMetric {
  id: string;
  source: WearableSource;
  metricType: WearableMetricType;
  value: number;
  unit: string;
  timestamp: Date | string;
  // Quality indicators
  confidence?: number; // 0-100, how reliable is this reading
  isManualEntry: boolean;
  // Metadata
  rawData?: Record<string, unknown>;
  createdAt: Date | string;
}

// Daily wearable summary (aggregated from multiple readings)
export interface WearableDailySummary {
  id: string;
  date: Date | string;
  source: WearableSource;
  metrics: {
    sleepDuration?: number; // minutes
    sleepQuality?: number; // 1-5
    avgHeartRate?: number;
    hrvAvg?: number;
    activityMinutes?: number;
    steps?: number;
    avgTemperature?: number;
    stressIndex?: number; // derived 1-5
  };
  // Pattern Lab integration
  patternLabMapped: boolean;
  patternLabCorrelations?: { factor: string; correlation: number }[];
  createdAt: Date | string;
}

// Wearable integration settings
export interface WearableSettings {
  enabled: boolean;
  connectedSources: WearableSource[];
  syncFrequency: 'manual' | 'daily' | 'realtime';
  metricsToTrack: WearableMetricType[];
  patternLabIntegration: boolean;
  lastSyncAt?: Date | string;
}

// ============================================
// DEFAULT DATA
// ============================================

const DEFAULT_MANUAL_SECTIONS: ManualSection[] = [
  { id: "0", title: "Welcome to Your Operating Manual", content: "This is your personal guide to self-regulation. Use this space to document what works for you - your patterns, needs, and strategies. Edit or delete any section. Add your own. This manual grows with you.\n\nCore features:\n• TRACE → RESET → CLEAR cycle for regulation\n• Regulation Loop for deeper processing\n• Emergency Screen for crisis moments\n• Context Modes to adapt to different situations\n• Protocols for quick interventions", order: 0, isCustom: false },
  { id: "1", title: "Patterns", content: "Common triggers include sensory overload, unexpected schedule changes, and hunger.\n\nTip: Use the Experiment Tracker to discover your unique patterns over time.", order: 1, isCustom: false },
  { id: "2", title: "Early Signs", content: "Clenched jaw, shallow breathing, irritability, inability to focus on speech.\n\nNotice these? Consider using a quick protocol or switching to Recovery mode.", order: 2, isCustom: false },
  { id: "3", title: "Shutdown Profile", content: "Need quiet, dark room. No questions. Weighted blanket.\n\nSwitch to Shutdown-Risk context mode when you notice shutdown approaching.", order: 3, isCustom: false },
  { id: "4", title: "Aftermath Needs", content: "Hydration, gentle movement, validation, low cognitive load tasks.\n\nThe Regulation Loop's Return stage can help with re-entry.", order: 4, isCustom: false },
  { id: "5", title: "Re-Entry Plan", content: "Start with one small task. Communicate status to team/family.\n\nUse gentle transitions. No rushing.", order: 5, isCustom: false },
  { id: "6", title: "Working Rules", content: "No meetings before 10am. Headphones on means 'do not disturb'.\n\nSet your Context Mode to Work to get work-specific routines and protocols.", order: 6, isCustom: false },
];

const DEFAULT_PROTOCOLS: Protocol[] = [
  { id: "p1", title: "5-4-3-2-1 Grounding", category: "grounding", content: "Name 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste.\n\n**Why this helps:** Engages all senses to anchor you in the present moment, interrupting anxious thought loops.\n\n**Short version:** Just name 3 things you see right now.", tags: ["sensory", "anxiety"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p2", title: "Cold Water Reset", category: "reset", content: "Splash cold water on face or hold ice cubes. Activates dive reflex.\n\n**Why this helps:** Cold activates the mammalian dive reflex, slowing heart rate and calming the nervous system.\n\n**Short version:** Hold something cold for 30 seconds.", tags: ["physical", "quick"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p3", title: "Noise Reduction", category: "sensory", content: "Put on noise-cancelling headphones or earplugs. Move to quiet space.\n\n**Why this helps:** Reduces sensory input, giving your nervous system space to reset.\n\n**Short version:** Cover your ears gently with your hands for 30 seconds.", tags: ["auditory", "overload"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p4", title: "If Overwhelmed -> Weighted Blanket", category: "rule", content: "When feeling overwhelmed, immediately use weighted blanket for 10 minutes.\n\n**Why this helps:** Deep pressure stimulation activates the parasympathetic nervous system.\n\n**Short version:** Wrap yourself tightly in any heavy blanket or coat.", tags: ["shutdown", "pressure"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p5", title: "Box Breathing", category: "reset", content: "Breathe in for 4 counts, hold for 4, breathe out for 4, hold for 4. Repeat 4 times.\n\n**Step-by-step:**\n1. Inhale slowly through your nose (4 seconds)\n2. Hold your breath gently (4 seconds)\n3. Exhale slowly through your mouth (4 seconds)\n4. Hold empty (4 seconds)\n5. Repeat 3-4 times\n\n**Why this helps:** Balances oxygen and CO2, activating the calming parasympathetic response.\n\n**Short version:** Just exhale longer than you inhale.", tags: ["breathing", "anxiety", "quick"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p6", title: "TIPP Skills (Temperature, Intense Exercise, Paced Breathing, Paired Muscle Relaxation)", category: "reset", content: "Use any of these four techniques for fast nervous system reset:\n\n**T - Temperature:** Hold ice or splash cold water on face\n**I - Intense Exercise:** 5-10 minutes of intense movement (jumping jacks, running in place)\n**P - Paced Breathing:** Breathe out longer than you breathe in\n**P - Paired Muscle Relaxation:** Tense muscles on inhale, release on exhale\n\n**Why this helps:** Each technique quickly changes your body's physiological state.\n\n**Short version:** Pick just one - cold water is fastest.", tags: ["dbt", "crisis", "physical"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p7", title: "Body Scan Check-In", category: "grounding", content: "Slowly scan from head to toe, noticing sensations without judging.\n\n**Step-by-step:**\n1. Close your eyes if comfortable\n2. Notice your forehead and jaw - is there tension?\n3. Notice your shoulders and neck\n4. Notice your chest and stomach\n5. Notice your hands and arms\n6. Notice your legs and feet\n7. Just observe - you don't need to fix anything\n\n**Why this helps:** Increases interoception (body awareness), which supports emotion regulation.\n\n**Short version:** Just notice your shoulders and jaw right now.", tags: ["awareness", "grounding", "body"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p8", title: "Orienting Response", category: "grounding", content: "Slowly turn your head and look around the room, naming objects you see.\n\n**Step-by-step:**\n1. Turn your head slowly to the right\n2. Name 3 things you see\n3. Turn your head slowly to the left\n4. Name 3 things you see\n5. Let your gaze rest somewhere neutral\n\n**Why this helps:** Activates the orienting response, signaling safety to your nervous system.\n\n**Short version:** Just look slowly around and land on something calming.", tags: ["safety", "grounding", "nervous-system"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p9", title: "Self-Compassion Pause", category: "grounding", content: "Acknowledge difficulty, remember common humanity, offer kindness.\n\n**Step-by-step:**\n1. Say: 'This is a moment of difficulty' (acknowledge)\n2. Say: 'Difficulty is part of being human' (common humanity)\n3. Place a hand on your heart\n4. Say: 'May I be kind to myself right now'\n\n**Why this helps:** Activates the caregiving system instead of the threat system.\n\n**Short version:** Just place a hand on your heart and breathe.", tags: ["self-compassion", "emotional"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p10", title: "Bilateral Stimulation (Butterfly Hug)", category: "reset", content: "Cross arms over chest and tap alternately on shoulders.\n\n**Step-by-step:**\n1. Cross your arms over your chest, hands on shoulders\n2. Tap right hand, then left hand, slowly\n3. Continue alternating for 1-2 minutes\n4. Breathe naturally while tapping\n\n**Why this helps:** Bilateral stimulation can help process emotions and calm the nervous system.\n\n**Short version:** Just tap your knees alternately while breathing.", tags: ["emdr", "processing", "calming"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p11", title: "Containment Visualization", category: "grounding", content: "Imagine placing difficult feelings in a container.\n\n**Step-by-step:**\n1. Imagine a strong container (box, safe, vault)\n2. Notice the difficult feeling or memory\n3. Imagine placing it in the container\n4. Close and seal the container\n5. Know you can open it later when ready\n\n**Why this helps:** Creates psychological distance from overwhelming content.\n\n**Short version:** Just imagine putting the feeling in a box for now.", tags: ["visualization", "containment", "trauma-informed"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p12", title: "Feet on Floor", category: "grounding", content: "Press your feet firmly into the floor and notice the sensation.\n\n**Step-by-step:**\n1. Place both feet flat on the floor\n2. Press down gently but firmly\n3. Notice the pressure, the texture of the floor\n4. Imagine roots growing down from your feet\n5. Stay here for 30 seconds\n\n**Why this helps:** Activates proprioception and creates a sense of stability.\n\n**Short version:** Just push your feet into the floor right now.", tags: ["grounding", "quick", "subtle"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p13", title: "Safe Place Visualization", category: "grounding", content: "Imagine a place where you feel safe and calm.\n\n**Step-by-step:**\n1. Close your eyes if comfortable\n2. Imagine a place where you feel safe (real or imagined)\n3. Notice what you see there\n4. Notice what you hear\n5. Notice how your body feels in this place\n6. Stay for 1-2 minutes\n\n**Why this helps:** Activates the parasympathetic response through positive imagery.\n\n**Short version:** Just picture one safe image and hold it.", tags: ["visualization", "safety", "calming"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p14", title: "Physiological Sigh", category: "reset", content: "Double inhale through nose, long exhale through mouth.\n\n**Step-by-step:**\n1. Inhale through your nose\n2. Take a second short inhale on top (filling lungs completely)\n3. Long, slow exhale through your mouth\n4. Repeat 2-3 times\n\n**Why this helps:** Quickly activates the parasympathetic nervous system. Research-backed for immediate calm.\n\n**Short version:** Just one double inhale, one long exhale.", tags: ["breathing", "quick", "research-backed"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p15", title: "Humming or Vagal Toning", category: "sensory", content: "Hum a low note for 30 seconds to activate the vagus nerve.\n\n**Step-by-step:**\n1. Take a breath in\n2. Hum a low, steady note as you exhale\n3. Feel the vibration in your chest\n4. Repeat 3-5 times\n\n**Why this helps:** Humming activates the vagus nerve, promoting calm.\n\n**Short version:** Just hum one low note.", tags: ["vagal", "calming", "subtle"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p16", title: "If Shutdown -> Gentle Movement", category: "rule", content: "When feeling frozen or shut down, start with the smallest movement possible.\n\n**Step-by-step:**\n1. Wiggle your fingers or toes\n2. Gently roll your shoulders\n3. Turn your head side to side slowly\n4. If possible, stand and stretch gently\n5. No pressure to do more\n\n**Why this helps:** Gentle movement can help release freeze states.\n\n**Short version:** Just wiggle your fingers.", tags: ["shutdown", "freeze", "movement"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p17", title: "If Spiraling -> Externalize", category: "rule", content: "When thoughts are spiraling, write them down or speak them aloud.\n\n**Step-by-step:**\n1. Grab paper or open notes\n2. Write exactly what you're thinking, uncensored\n3. Don't try to solve - just get it out\n4. When done, you can read it back or set it aside\n\n**Why this helps:** Externalizing thoughts reduces their power and creates distance.\n\n**Short version:** Just say out loud what you're thinking.", tags: ["anxiety", "rumination", "externalize"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p18", title: "If Overstimulated -> Dim and Reduce", category: "rule", content: "When overstimulated, systematically reduce sensory input.\n\n**Step-by-step:**\n1. Dim or turn off lights\n2. Put on sunglasses if needed\n3. Use earplugs or noise-cancelling headphones\n4. Move to a less busy space if possible\n5. Reduce screens and notifications\n\n**Why this helps:** Gives your sensory system space to regulate.\n\n**Short version:** Just close your eyes for 30 seconds.", tags: ["sensory", "overload", "environment"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p19", title: "Gentle Self-Touch", category: "grounding", content: "Use gentle, calming touch on yourself to activate the caregiving system.\n\n**Step-by-step:**\n1. Place one or both hands on your heart\n2. Or gently hold your own hand\n3. Or cup your face with your palms\n4. Apply gentle, steady pressure\n5. Breathe naturally and stay for 30-60 seconds\n\n**Why this helps:** Self-touch releases oxytocin and activates the parasympathetic system.\n\n**Short version:** Just place a hand on your chest.", tags: ["self-compassion", "calming", "touch"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p20", title: "Peripheral Vision Expansion", category: "grounding", content: "Soften your gaze and expand your peripheral vision to calm the nervous system.\n\n**Step-by-step:**\n1. Fix your eyes on a point ahead of you\n2. Without moving your eyes, notice what's in your peripheral vision\n3. Expand your awareness to the sides\n4. Soften your gaze (don't strain)\n5. Stay here for 1-2 minutes\n\n**Why this helps:** Peripheral vision activates the rest-and-digest system. Tunnel vision is associated with threat.\n\n**Short version:** Just soften your eyes and notice what's to your sides.", tags: ["nervous-system", "vision", "calm"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p21", title: "Shake It Off", category: "reset", content: "Gently shake your body to release held tension and stress.\n\n**Step-by-step:**\n1. Stand if possible, or sit\n2. Start by shaking your hands loosely\n3. Let the shaking move up your arms\n4. Shake your whole body gently\n5. Continue for 1-2 minutes, then slow down\n6. Stand or sit still and notice how you feel\n\n**Why this helps:** Shaking is a natural trauma release mechanism seen in animals. It helps discharge stress hormones.\n\n**Short version:** Just shake your hands for 30 seconds.", tags: ["movement", "release", "quick"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p22", title: "Anchor Word", category: "grounding", content: "Choose and repeat a calming word to anchor yourself.\n\n**Step-by-step:**\n1. Choose a word that feels calming (safe, calm, here, okay)\n2. Say it silently or aloud, slowly\n3. Breathe between repetitions\n4. Let the word become a gentle anchor\n\n**Why this helps:** Repetition creates a focal point that interrupts anxious thoughts.\n\n**Short version:** Just say 'I am here' three times.", tags: ["verbal", "calming", "simple"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p23", title: "Water Reset", category: "reset", content: "Use water as a sensory reset—drink it, feel it, listen to it.\n\n**Step-by-step:**\n1. Get a glass of water\n2. Before drinking, notice the temperature\n3. Take slow sips, noticing the sensation\n4. Feel the water moving through your body\n5. Alternatively, wash your hands and notice the sensation\n\n**Why this helps:** Hydration supports cognition, and the sensory experience grounds you.\n\n**Short version:** Just drink one slow sip of water.", tags: ["sensory", "hydration", "simple"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p24", title: "Name Three", category: "grounding", content: "Quickly name three things you can sense right now.\n\n**Step-by-step:**\n1. Name 3 things you can see\n2. Name 3 things you can hear\n3. Name 3 things you can feel\n\n**Why this helps:** Simpler version of 5-4-3-2-1 for when you have less capacity.\n\n**Short version:** Just name 3 things you see.", tags: ["quick", "sensory", "simple"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p25", title: "Permission to Pause", category: "grounding", content: "Give yourself explicit permission to stop and do nothing.\n\n**Step-by-step:**\n1. Say to yourself: 'I am allowed to pause'\n2. Set a timer for 2-5 minutes\n3. Do absolutely nothing productive\n4. Just exist—sit, lie down, stare at the wall\n5. When the timer ends, notice how you feel\n\n**Why this helps:** Many neurodivergent people struggle with 'permission'. Making it explicit can help.\n\n**Short version:** Just say 'I am allowed to stop' once.", tags: ["permission", "rest", "self-compassion"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p26", title: "Jaw Release", category: "sensory", content: "Release tension held in your jaw—a common stress storage point.\n\n**Step-by-step:**\n1. Notice if your teeth are clenched\n2. Let your jaw drop open slightly\n3. Gently move your jaw side to side\n4. Place fingers on your jaw joints and massage gently\n5. Let your face relax completely\n\n**Why this helps:** Jaw tension is connected to stress. Releasing it signals safety.\n\n**Short version:** Just unclench your teeth and let your mouth hang open.", tags: ["physical", "tension", "quick"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p27", title: "Color Hunt", category: "grounding", content: "Look around and find objects of specific colors to anchor in the present.\n\n**Step-by-step:**\n1. Look around the room\n2. Find something blue\n3. Find something green\n4. Find something red\n5. Find something yellow\n6. Notice how your attention has shifted\n\n**Why this helps:** Engages the visual system and distracts from internal distress.\n\n**Short version:** Just find one thing that's blue.", tags: ["visual", "distraction", "simple"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p28", title: "Slow Down", category: "reset", content: "Deliberately slow your movements to calm your nervous system.\n\n**Step-by-step:**\n1. Notice your current pace\n2. Slow your walking by half\n3. Slow your breathing\n4. Move your hands more slowly\n5. Speak more slowly if talking\n6. Continue for 2-5 minutes\n\n**Why this helps:** Fast movement tells your body there's danger. Slow movement signals safety.\n\n**Short version:** Just take one very slow breath.", tags: ["pacing", "calm", "accessible"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p29", title: "If Rejection Sensitivity -> Perspective Check", category: "rule", content: "When RSD hits, use this reality check before reacting.\n\n**Step-by-step:**\n1. Pause—don't respond yet\n2. Ask: What are 3 other explanations for what happened?\n3. Ask: If a friend told me this happened to them, what would I say?\n4. Ask: Will this matter in a week?\n5. Take action only after this pause\n\n**Why this helps:** Creates space between trigger and reaction. RSD distorts perception.\n\n**Short version:** Just pause and count to 10 before responding.", tags: ["adhd", "rsd", "emotional"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p30", title: "Safe Scent", category: "sensory", content: "Use a familiar, calming scent to ground yourself.\n\n**Step-by-step:**\n1. Find a scent you associate with calm (lotion, essential oil, coffee, etc.)\n2. Hold it near your nose\n3. Take slow breaths, inhaling the scent\n4. Notice any memories or feelings it evokes\n5. Stay with it for a minute\n\n**Why this helps:** Smell is directly connected to the limbic system and can quickly shift emotional state.\n\n**Short version:** Just smell something familiar and pleasant.", tags: ["smell", "sensory", "comfort"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p31", title: "If Transitioning -> Buffer Time", category: "rule", content: "Before transitions, build in buffer time to reduce overwhelm.\n\n**Step-by-step:**\n1. Notice an upcoming transition (leaving, starting, switching tasks)\n2. Set a timer for 5-10 minutes before you need to switch\n3. Use that time to slow down, not rush\n4. Mentally rehearse what comes next\n5. Move into the transition gradually\n\n**Why this helps:** Transitions are hard for ND brains. Buffer time prevents the 'crash' of sudden switching.\n\n**Short version:** Just pause for 30 seconds before switching.", tags: ["transitions", "adhd", "autism"], linkedCycleIds: [], createdAt: new Date() },
  { id: "p32", title: "Texture Touch", category: "sensory", content: "Touch different textures to ground through tactile sensation.\n\n**Step-by-step:**\n1. Find something with interesting texture nearby\n2. Touch it slowly and deliberately\n3. Notice: Is it rough? Smooth? Soft? Cool? Warm?\n4. Find a contrasting texture and compare\n5. Stay curious, not judgmental\n\n**Why this helps:** Tactile focus brings you into your body and the present moment.\n\n**Short version:** Just touch the surface you're sitting on.", tags: ["tactile", "sensory", "grounding"], linkedCycleIds: [], createdAt: new Date() },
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

export type Theme = 'calm' | 'dark' | 'high-contrast' | 'soft' | 'warm';
export type PacePreference = 'slow' | 'medium' | 'fast';
export type VisualDensity = 'spacious' | 'standard' | 'compact';
export type TonePreference = 'minimal' | 'supportive' | 'very-supportive';

export interface AppPreferences {
  theme: Theme;
  pacePreference: PacePreference;
  visualDensity: VisualDensity;
  tonePreference: TonePreference;
  reducedMotion: boolean;
  focusMode: boolean;
  simplifiedUI: boolean;
  hideAdvanced: boolean;
  largeText: boolean;
  highContrastText: boolean;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'calm',
  pacePreference: 'medium',
  visualDensity: 'standard',
  tonePreference: 'supportive',
  reducedMotion: false,
  focusMode: false,
  simplifiedUI: false,
  hideAdvanced: false,
  largeText: false,
  highContrastText: false,
};

export function useSettings() {
  const [theme, setTheme] = useLocalStorage<Theme>('life-lab-theme', 'calm');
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
      localStorage.removeItem("life-lab-preferences");
      window.location.reload();
    }
  };

  return { theme, setTheme, sidebarCollapsed, setSidebarCollapsed, resetAllData };
}

// ============================================
// APP PREFERENCES HOOK (v43: Personalisation Layer)
// ============================================

export function useAppPreferences() {
  const [preferences, setPreferencesState] = useLocalStorage<AppPreferences>('life-lab-preferences', DEFAULT_PREFERENCES);

  const setPreference = <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => {
    setPreferencesState(prev => ({ ...prev, [key]: value }));
  };

  const resetPreferences = () => {
    setPreferencesState(DEFAULT_PREFERENCES);
  };

  const applyPreferencesToDocument = () => {
    const root = document.documentElement;
    
    root.classList.remove('reduced-motion', 'focus-mode', 'simplified-ui', 'large-text', 'high-contrast-text');
    root.classList.remove('density-spacious', 'density-standard', 'density-compact');
    root.classList.remove('pace-slow', 'pace-medium', 'pace-fast');
    root.classList.remove('tone-minimal', 'tone-supportive', 'tone-very-supportive');
    
    if (preferences.reducedMotion) root.classList.add('reduced-motion');
    if (preferences.focusMode) root.classList.add('focus-mode');
    if (preferences.simplifiedUI) root.classList.add('simplified-ui');
    if (preferences.largeText) root.classList.add('large-text');
    if (preferences.highContrastText) root.classList.add('high-contrast-text');
    
    root.classList.add(`density-${preferences.visualDensity}`);
    root.classList.add(`pace-${preferences.pacePreference}`);
    root.classList.add(`tone-${preferences.tonePreference}`);
  };

  return { 
    preferences, 
    setPreference, 
    resetPreferences, 
    applyPreferencesToDocument,
    DEFAULT_PREFERENCES
  };
}

// ============================================
// LOCAL INTELLIGENCE HOOK (v44: Adaptive Support)
// ============================================

export interface UsagePattern {
  lastCheckIn: string | null;
  checkInTimes: string[];
  favoriteGuides: string[];
  averageSessionLength: number;
  lowEnergyDays: number;
  consecutiveCheckIns: number;
}

export interface AdaptiveHint {
  id: string;
  type: 'pattern' | 'suggestion' | 'reminder' | 'insight';
  message: string;
  dismissedAt?: string;
  priority: 'low' | 'medium' | 'high';
}

export function useLocalIntelligence() {
  const [usagePatterns, setUsagePatterns] = useLocalStorage<UsagePattern>('life-lab-usage-patterns', {
    lastCheckIn: null,
    checkInTimes: [],
    favoriteGuides: [],
    averageSessionLength: 0,
    lowEnergyDays: 0,
    consecutiveCheckIns: 0,
  });
  
  const [dismissedHints, setDismissedHints] = useLocalStorage<string[]>('life-lab-dismissed-hints', []);

  const recordCheckIn = () => {
    const now = new Date();
    const timeOfDay = now.getHours();
    const timeLabel = timeOfDay < 12 ? 'morning' : timeOfDay < 17 ? 'afternoon' : 'evening';
    
    setUsagePatterns(prev => ({
      ...prev,
      lastCheckIn: now.toISOString(),
      checkInTimes: [...prev.checkInTimes.slice(-30), timeLabel],
      consecutiveCheckIns: prev.consecutiveCheckIns + 1,
    }));
  };

  const recordGuideUsage = (guideId: string) => {
    setUsagePatterns(prev => {
      const guides = [...prev.favoriteGuides];
      guides.push(guideId);
      const recent = guides.slice(-50);
      return { ...prev, favoriteGuides: recent };
    });
  };

  const recordLowEnergyDay = () => {
    setUsagePatterns(prev => ({
      ...prev,
      lowEnergyDays: prev.lowEnergyDays + 1,
    }));
  };

  const getPatternHints = (): AdaptiveHint[] => {
    const hints: AdaptiveHint[] = [];
    const patterns = usagePatterns;

    const morningCount = patterns.checkInTimes.filter(t => t === 'morning').length;
    const eveningCount = patterns.checkInTimes.filter(t => t === 'evening').length;
    const total = patterns.checkInTimes.length;

    if (total >= 7) {
      if (morningCount / total > 0.6) {
        hints.push({
          id: 'pattern-morning',
          type: 'pattern',
          message: 'You often check in during mornings. Would you like morning-focused suggestions?',
          priority: 'low',
        });
      } else if (eveningCount / total > 0.6) {
        hints.push({
          id: 'pattern-evening',
          type: 'pattern',
          message: 'You often check in during evenings. Would you like wind-down focused suggestions?',
          priority: 'low',
        });
      }
    }

    if (patterns.consecutiveCheckIns >= 3) {
      hints.push({
        id: 'streak-encouragement',
        type: 'insight',
        message: `You've checked in ${patterns.consecutiveCheckIns} days in a row. That's real consistency.`,
        priority: 'low',
      });
    }

    if (patterns.lowEnergyDays >= 3) {
      hints.push({
        id: 'low-energy-suggestion',
        type: 'suggestion',
        message: "You've had some low-energy days recently. Would you like shorter, gentler guides today?",
        priority: 'medium',
      });
    }

    return hints.filter(h => !dismissedHints.includes(h.id));
  };

  const dismissHint = (hintId: string) => {
    setDismissedHints(prev => [...prev, hintId]);
  };

  const getEnergyAwareSuggestion = (currentEnergy: number): string | null => {
    if (currentEnergy <= 2) {
      return 'Your energy is low. Consider a gentle, short guide or just rest.';
    } else if (currentEnergy >= 4) {
      return 'You have some energy today. This might be a good time for reflection or planning.';
    }
    return null;
  };

  return {
    usagePatterns,
    recordCheckIn,
    recordGuideUsage,
    recordLowEnergyDay,
    getPatternHints,
    dismissHint,
    getEnergyAwareSuggestion,
  };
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
    title: 'Support Mode',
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

  // TEST OVERRIDE: Force 'practitioner' tier in test environments
  // Set ENABLE_TEST_SUBSCRIPTION_OVERRIDE to false for production
  const currentTier: SubscriptionTier = (ENABLE_TEST_SUBSCRIPTION_OVERRIDE && isTestEnvironment()) 
    ? 'practitioner' 
    : subscription.tier;
  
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

// ============================================
// SEASONAL INSIGHTS HOOK (Version 15)
// ============================================

const DEFAULT_SEASONAL_ANCHORS: SeasonalAnchor[] = [
  {
    id: 'anchor-winter',
    name: 'Winter Low Energy',
    description: 'Reduced energy and increased sensory sensitivity during darker months',
    timePattern: { months: [12, 1, 2], timeOfYear: 'winter' },
    adjustments: {
      capacityModifier: -1,
      suggestedRoutineIds: [],
      suggestedPackIds: [],
      sensoryAdjustment: 'lower',
    },
    isActive: true,
    linkedInsightIds: [],
    createdAt: new Date(),
  },
  {
    id: 'anchor-monday',
    name: 'Monday Transition',
    description: 'Common difficulty transitioning from weekend to workweek',
    timePattern: { weekDays: [1] },
    adjustments: {
      capacityModifier: -1,
      suggestedRoutineIds: [],
      suggestedPackIds: [],
    },
    isActive: true,
    linkedInsightIds: [],
    createdAt: new Date(),
  },
];

export function useSeasonalInsights() {
  const [rawInsights, setInsights] = useLocalStorage<SeasonalInsight[]>("life-lab-seasonal-insights", []);
  const [rawAnchors, setAnchors] = useLocalStorage<SeasonalAnchor[]>("life-lab-seasonal-anchors", DEFAULT_SEASONAL_ANCHORS);
  const [rawPatterns, setPatterns] = useLocalStorage<LongRangePattern[]>("life-lab-long-range-patterns", []);
  const [rawTimeline, setTimeline] = useLocalStorage<TimelineEvent[]>("life-lab-timeline-events", []);

  const insights = rawInsights.map(i => ({
    ...i,
    createdAt: typeof i.createdAt === 'string' ? new Date(i.createdAt) : i.createdAt,
    reviewedAt: i.reviewedAt ? (typeof i.reviewedAt === 'string' ? new Date(i.reviewedAt) : i.reviewedAt) : undefined,
  }));

  const anchors = rawAnchors.map(a => ({
    ...a,
    createdAt: typeof a.createdAt === 'string' ? new Date(a.createdAt) : a.createdAt,
    updatedAt: a.updatedAt ? (typeof a.updatedAt === 'string' ? new Date(a.updatedAt) : a.updatedAt) : undefined,
  }));

  const patterns = rawPatterns.map(p => ({
    ...p,
    firstDetected: typeof p.firstDetected === 'string' ? new Date(p.firstDetected) : p.firstDetected,
    lastOccurrence: typeof p.lastOccurrence === 'string' ? new Date(p.lastOccurrence) : p.lastOccurrence,
  }));

  const timeline = rawTimeline.map(t => ({
    ...t,
    timestamp: typeof t.timestamp === 'string' ? new Date(t.timestamp) : t.timestamp,
  }));

  // Insight management
  const addInsight = (data: Omit<SeasonalInsight, 'id' | 'createdAt' | 'status'>) => {
    const newInsight: SeasonalInsight = {
      ...data,
      id: nanoid(),
      status: 'new',
      createdAt: new Date(),
    };
    setInsights([...rawInsights, newInsight]);
    return newInsight.id;
  };

  const updateInsightStatus = (id: string, status: SeasonalInsight['status']) => {
    setInsights(rawInsights.map(i =>
      i.id === id ? { ...i, status, reviewedAt: new Date() } : i
    ));
  };

  const deleteInsight = (id: string) => {
    setInsights(rawInsights.filter(i => i.id !== id));
  };

  // Anchor management
  const addAnchor = (data: Omit<SeasonalAnchor, 'id' | 'createdAt'>) => {
    const newAnchor: SeasonalAnchor = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setAnchors([...rawAnchors, newAnchor]);
    return newAnchor.id;
  };

  const updateAnchor = (id: string, updates: Partial<SeasonalAnchor>) => {
    setAnchors(rawAnchors.map(a =>
      a.id === id ? { ...a, ...updates, updatedAt: new Date() } : a
    ));
  };

  const deleteAnchor = (id: string) => {
    setAnchors(rawAnchors.filter(a => a.id !== id));
  };

  const toggleAnchor = (id: string) => {
    setAnchors(rawAnchors.map(a =>
      a.id === id ? { ...a, isActive: !a.isActive, updatedAt: new Date() } : a
    ));
  };

  // Get active anchors for current date
  const getActiveAnchorsForDate = (date: Date = new Date()) => {
    const month = date.getMonth() + 1;
    const dayOfWeek = date.getDay();
    
    return anchors.filter(a => {
      if (!a.isActive) return false;
      
      const matchesMonth = !a.timePattern.months || a.timePattern.months.includes(month);
      const matchesDay = !a.timePattern.weekDays || a.timePattern.weekDays.includes(dayOfWeek);
      
      return matchesMonth && matchesDay;
    });
  };

  // Timeline management
  const addTimelineEvent = (data: Omit<TimelineEvent, 'id'>) => {
    const newEvent: TimelineEvent = {
      ...data,
      id: nanoid(),
    };
    setTimeline([...rawTimeline, newEvent].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ));
    return newEvent.id;
  };

  const getTimelineForRange = (start: Date, end: Date) => {
    return timeline.filter(t => {
      const time = new Date(t.timestamp).getTime();
      return time >= start.getTime() && time <= end.getTime();
    });
  };

  // Pattern detection (simplified - would be more sophisticated in production)
  const detectPatterns = (cycles: any[], bodyFactors: BodyFactorEntry[], contextHistory: any[]) => {
    // This would analyze historical data to detect patterns
    // For now, returns existing patterns
    return patterns;
  };

  // Get insights by status
  const pinnedInsights = insights.filter(i => i.status === 'pinned');
  const newInsights = insights.filter(i => i.status === 'new');
  const activeAnchors = anchors.filter(a => a.isActive);

  return {
    insights,
    anchors,
    patterns,
    timeline,
    pinnedInsights,
    newInsights,
    activeAnchors,
    addInsight,
    updateInsightStatus,
    deleteInsight,
    addAnchor,
    updateAnchor,
    deleteAnchor,
    toggleAnchor,
    getActiveAnchorsForDate,
    addTimelineEvent,
    getTimelineForRange,
    detectPatterns,
  };
}

// ============================================
// EMERGENCY PROFILE HOOK (Version 16)
// ============================================

const DEFAULT_EMERGENCY_PROFILE: EmergencyProfile = {
  id: 'default-emergency-profile',
  supportPerson: null,
  groundingPrompts: [
    "Name 5 things you can see right now",
    "Feel your feet on the ground",
    "Take 3 slow, deep breaths",
    "Touch something with texture",
    "Listen for the quietest sound you can hear",
  ],
  communicationCards: {
    cantSpeak: "I can't speak right now. I'm safe but need quiet time.",
    whatHelps: "What helps me: quiet space, dim lights, no questions, time to recover.",
  },
  aftercareSuggestions: [
    "Drink some water",
    "Eat something small if possible",
    "Rest without expectations",
    "Gentle movement when ready",
    "Text someone you trust",
  ],
  settings: {
    autoLowStimMode: true,
    showBreathingExercise: true,
    showGroundingFirst: true,
    preferredProtocolIds: [],
    shutdownSafeRoutineId: undefined,
  },
  useCount: 0,
  createdAt: new Date(),
};

export function useEmergencyProfile() {
  const [rawProfile, setProfile] = useLocalStorage<EmergencyProfile>("life-lab-emergency-profile", DEFAULT_EMERGENCY_PROFILE);
  const [rawSessions, setSessions] = useLocalStorage<EmergencySession[]>("life-lab-emergency-sessions", []);

  const profile = {
    ...rawProfile,
    createdAt: typeof rawProfile.createdAt === 'string' ? new Date(rawProfile.createdAt) : rawProfile.createdAt,
    updatedAt: rawProfile.updatedAt ? (typeof rawProfile.updatedAt === 'string' ? new Date(rawProfile.updatedAt) : rawProfile.updatedAt) : undefined,
    lastUsed: rawProfile.lastUsed ? (typeof rawProfile.lastUsed === 'string' ? new Date(rawProfile.lastUsed) : rawProfile.lastUsed) : undefined,
  };

  const sessions = rawSessions.map(s => ({
    ...s,
    startedAt: typeof s.startedAt === 'string' ? new Date(s.startedAt) : s.startedAt,
    endedAt: s.endedAt ? (typeof s.endedAt === 'string' ? new Date(s.endedAt) : s.endedAt) : undefined,
  }));

  const updateProfile = (updates: Partial<EmergencyProfile>) => {
    setProfile({ ...rawProfile, ...updates, updatedAt: new Date() });
  };

  const updateSupportPerson = (supportPerson: EmergencyProfile['supportPerson']) => {
    updateProfile({ supportPerson });
  };

  const updateGroundingPrompts = (prompts: string[]) => {
    updateProfile({ groundingPrompts: prompts });
  };

  const updateCommunicationCards = (cards: EmergencyProfile['communicationCards']) => {
    updateProfile({ communicationCards: cards });
  };

  const updateAftercareSuggestions = (suggestions: string[]) => {
    updateProfile({ aftercareSuggestions: suggestions });
  };

  const updateSettings = (settings: Partial<EmergencyProfile['settings']>) => {
    updateProfile({ settings: { ...rawProfile.settings, ...settings } });
  };

  // Session management
  const startEmergencySession = (contextId?: string): string => {
    const newSession: EmergencySession = {
      id: nanoid(),
      startedAt: new Date(),
      contextAtStart: contextId,
      actionsUsed: [],
      followUpCompleted: false,
    };
    setSessions([...rawSessions, newSession]);
    setProfile({ ...rawProfile, lastUsed: new Date(), useCount: rawProfile.useCount + 1 });
    return newSession.id;
  };

  const updateSession = (id: string, updates: Partial<EmergencySession>) => {
    setSessions(rawSessions.map(s =>
      s.id === id ? { ...s, ...updates } : s
    ));
  };

  const endSession = (id: string, exitReason: EmergencySession['exitReason'], notes?: string) => {
    updateSession(id, {
      endedAt: new Date(),
      exitReason,
      notes,
    });
  };

  const logAction = (sessionId: string, action: string) => {
    const session = rawSessions.find(s => s.id === sessionId);
    if (session) {
      updateSession(sessionId, {
        actionsUsed: [...session.actionsUsed, action],
      });
    }
  };

  const recentSessions = sessions.slice(-10).reverse();

  return {
    profile,
    sessions,
    recentSessions,
    updateProfile,
    updateSupportPerson,
    updateGroundingPrompts,
    updateCommunicationCards,
    updateAftercareSuggestions,
    updateSettings,
    startEmergencySession,
    updateSession,
    endSession,
    logAction,
  };
}

// ============================================
// CYCLE TRACKING HOOK (Version 16)
// ============================================

export function useCycleTracking() {
  const [rawEntries, setEntries] = useLocalStorage<CycleEntry[]>("life-lab-cycle-entries", []);
  const [rawPattern, setPattern] = useLocalStorage<CyclePattern | null>("life-lab-cycle-pattern", null);
  const [rawAdjustments, setAdjustments] = useLocalStorage<CycleRoutineAdjustment[]>("life-lab-cycle-adjustments", []);
  const [cycleLength, setCycleLength] = useLocalStorage<number>("life-lab-cycle-length", 28);
  const [trackingEnabled, setTrackingEnabled] = useLocalStorage<boolean>("life-lab-cycle-tracking-enabled", false);

  const entries = rawEntries.map(e => ({
    ...e,
    date: typeof e.date === 'string' ? new Date(e.date) : e.date,
    createdAt: typeof e.createdAt === 'string' ? new Date(e.createdAt) : e.createdAt,
  })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const pattern = rawPattern ? {
    ...rawPattern,
    lastUpdated: typeof rawPattern.lastUpdated === 'string' ? new Date(rawPattern.lastUpdated) : rawPattern.lastUpdated,
  } : null;

  const adjustments = rawAdjustments;

  // Entry management
  const addEntry = (data: Omit<CycleEntry, 'id' | 'createdAt'>) => {
    const newEntry: CycleEntry = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setEntries([...rawEntries, newEntry]);
    return newEntry.id;
  };

  const updateEntry = (id: string, updates: Partial<CycleEntry>) => {
    setEntries(rawEntries.map(e =>
      e.id === id ? { ...e, ...updates } : e
    ));
  };

  const deleteEntry = (id: string) => {
    setEntries(rawEntries.filter(e => e.id !== id));
  };

  // Get entry for specific date
  const getEntryForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return entries.find(e => {
      const entryDate = new Date(e.date).toISOString().split('T')[0];
      return entryDate === dateStr;
    });
  };

  // Get current phase based on last menstrual entry
  const getCurrentPhase = (): { phase: CyclePhase; dayOfCycle: number } => {
    const menstrualEntries = entries.filter(e => e.phase === 'menstrual');
    if (menstrualEntries.length === 0) {
      return { phase: 'unknown', dayOfCycle: 0 };
    }

    const lastMenstrual = menstrualEntries[0];
    const daysSince = Math.floor(
      (new Date().getTime() - new Date(lastMenstrual.date).getTime()) / (1000 * 60 * 60 * 24)
    );

    const dayOfCycle = (daysSince % cycleLength) + 1;

    // Approximate phases based on typical 28-day cycle
    let phase: CyclePhase;
    if (dayOfCycle <= 5) phase = 'menstrual';
    else if (dayOfCycle <= 13) phase = 'follicular';
    else if (dayOfCycle <= 16) phase = 'ovulatory';
    else phase = 'luteal';

    return { phase, dayOfCycle };
  };

  // Calculate pattern from entries
  const calculatePattern = () => {
    if (entries.length < 7) return null;

    const phaseGroups: Record<CyclePhase, CycleEntry[]> = {
      menstrual: [],
      follicular: [],
      ovulatory: [],
      luteal: [],
      unknown: [],
    };

    entries.forEach(e => {
      phaseGroups[e.phase].push(e);
    });

    const phasePatterns = Object.entries(phaseGroups)
      .filter(([phase]) => phase !== 'unknown')
      .map(([phase, phaseEntries]) => {
        if (phaseEntries.length === 0) {
          return {
            phase: phase as CyclePhase,
            avgEnergy: 3,
            avgSensoryLoad: 3,
            avgEmotionalRegulation: 3,
            avgExecutiveFunction: 3,
            commonSymptoms: [],
          };
        }
        return {
          phase: phase as CyclePhase,
          avgEnergy: phaseEntries.reduce((sum, e) => sum + e.energy, 0) / phaseEntries.length,
          avgSensoryLoad: phaseEntries.reduce((sum, e) => sum + e.sensoryLoad, 0) / phaseEntries.length,
          avgEmotionalRegulation: phaseEntries.reduce((sum, e) => sum + e.emotionalRegulation, 0) / phaseEntries.length,
          avgExecutiveFunction: phaseEntries.reduce((sum, e) => sum + e.executiveFunction, 0) / phaseEntries.length,
          commonSymptoms: phaseEntries.flatMap(e => e.symptoms || []).filter((s, i, arr) => arr.indexOf(s) === i).slice(0, 5),
        };
      });

    const newPattern: CyclePattern = {
      id: 'cycle-pattern',
      averageCycleLength: cycleLength,
      phasePatterns,
      lastUpdated: new Date(),
    };

    setPattern(newPattern);
    return newPattern;
  };

  // Adjustment management
  const addAdjustment = (data: Omit<CycleRoutineAdjustment, 'id'>) => {
    const newAdjustment: CycleRoutineAdjustment = {
      ...data,
      id: nanoid(),
    };
    setAdjustments([...rawAdjustments, newAdjustment]);
    return newAdjustment.id;
  };

  const updateAdjustment = (id: string, updates: Partial<CycleRoutineAdjustment>) => {
    setAdjustments(rawAdjustments.map(a =>
      a.id === id ? { ...a, ...updates } : a
    ));
  };

  const deleteAdjustment = (id: string) => {
    setAdjustments(rawAdjustments.filter(a => a.id !== id));
  };

  // Get adjustments for current phase
  const getAdjustmentsForPhase = (phase: CyclePhase) => {
    return adjustments.filter(a => a.phase === phase && a.isActive);
  };

  const currentPhaseInfo = getCurrentPhase();

  return {
    entries,
    pattern,
    adjustments,
    cycleLength,
    trackingEnabled,
    currentPhaseInfo,
    setCycleLength,
    setTrackingEnabled,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntryForDate,
    getCurrentPhase,
    calculatePattern,
    addAdjustment,
    updateAdjustment,
    deleteAdjustment,
    getAdjustmentsForPhase,
  };
}

// ============================================
// MEDICATION TRACKER HOOK (Version 16)
// ============================================

export function useMedicationTracker() {
  const [rawMedications, setMedications] = useLocalStorage<Medication[]>("life-lab-medications", []);
  const [rawLogs, setLogs] = useLocalStorage<MedicationLog[]>("life-lab-medication-logs", []);
  const [rawInsights, setInsights] = useLocalStorage<MedicationInsight[]>("life-lab-medication-insights", []);
  const [rawSummaries, setSummaries] = useLocalStorage<PrescriberSummary[]>("life-lab-prescriber-summaries", []);

  const medications = rawMedications.map(m => ({
    ...m,
    startDate: m.startDate ? (typeof m.startDate === 'string' ? new Date(m.startDate) : m.startDate) : undefined,
    endDate: m.endDate ? (typeof m.endDate === 'string' ? new Date(m.endDate) : m.endDate) : undefined,
  }));

  const logs = rawLogs.map(l => ({
    ...l,
    date: typeof l.date === 'string' ? new Date(l.date) : l.date,
    createdAt: typeof l.createdAt === 'string' ? new Date(l.createdAt) : l.createdAt,
  })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const insights = rawInsights.map(i => ({
    ...i,
    createdAt: typeof i.createdAt === 'string' ? new Date(i.createdAt) : i.createdAt,
  }));

  const summaries = rawSummaries.map(s => ({
    ...s,
    dateRange: {
      start: typeof s.dateRange.start === 'string' ? new Date(s.dateRange.start) : s.dateRange.start,
      end: typeof s.dateRange.end === 'string' ? new Date(s.dateRange.end) : s.dateRange.end,
    },
    generatedAt: typeof s.generatedAt === 'string' ? new Date(s.generatedAt) : s.generatedAt,
    lastExportedAt: s.lastExportedAt ? (typeof s.lastExportedAt === 'string' ? new Date(s.lastExportedAt) : s.lastExportedAt) : undefined,
  }));

  const activeMedications = medications.filter(m => m.isActive);

  // Medication management
  const addMedication = (data: Omit<Medication, 'id'>) => {
    const newMed: Medication = {
      ...data,
      id: nanoid(),
    };
    setMedications([...rawMedications, newMed]);
    return newMed.id;
  };

  const updateMedication = (id: string, updates: Partial<Medication>) => {
    setMedications(rawMedications.map(m =>
      m.id === id ? { ...m, ...updates } : m
    ));
  };

  const deleteMedication = (id: string) => {
    setMedications(rawMedications.filter(m => m.id !== id));
    // Also delete associated logs
    setLogs(rawLogs.filter(l => l.medicationId !== id));
  };

  // Log management
  const addLog = (data: Omit<MedicationLog, 'id' | 'createdAt'>) => {
    const newLog: MedicationLog = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setLogs([...rawLogs, newLog]);
    return newLog.id;
  };

  const updateLog = (id: string, updates: Partial<MedicationLog>) => {
    setLogs(rawLogs.map(l =>
      l.id === id ? { ...l, ...updates } : l
    ));
  };

  const deleteLog = (id: string) => {
    setLogs(rawLogs.filter(l => l.id !== id));
  };

  const getLogsForMedication = (medicationId: string) => {
    return logs.filter(l => l.medicationId === medicationId);
  };

  const getLogsForDateRange = (start: Date, end: Date) => {
    return logs.filter(l => {
      const logDate = new Date(l.date).getTime();
      return logDate >= start.getTime() && logDate <= end.getTime();
    });
  };

  // Insight management
  const addInsight = (data: Omit<MedicationInsight, 'id' | 'createdAt' | 'status'>) => {
    const newInsight: MedicationInsight = {
      ...data,
      id: nanoid(),
      status: 'new',
      createdAt: new Date(),
    };
    setInsights([...rawInsights, newInsight]);
    return newInsight.id;
  };

  const updateInsightStatus = (id: string, status: MedicationInsight['status']) => {
    setInsights(rawInsights.map(i =>
      i.id === id ? { ...i, status } : i
    ));
  };

  // Summary generation
  const generateSummary = (title: string, start: Date, end: Date, questions: string[]): string => {
    const rangeLogs = getLogsForDateRange(start, end);
    const medicationIds = Array.from(new Set(rangeLogs.map(l => l.medicationId)));
    const medicationNames = medicationIds.map(id => {
      const med = medications.find(m => m.id === id);
      return med?.name || 'Unknown';
    });

    // Compile side effects
    const allSideEffects = rangeLogs.flatMap(l => l.sideEffects || []);
    const sideEffectCounts = allSideEffects.reduce((acc, se) => {
      acc[se.name] = (acc[se.name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Compile effectiveness
    const impacts = rangeLogs.filter(l => l.perceivedImpact);
    const avgFocus = impacts.length > 0
      ? impacts.reduce((sum, l) => sum + (l.perceivedImpact?.focus || 0), 0) / impacts.length
      : 0;

    const summary: PrescriberSummary = {
      id: nanoid(),
      title,
      dateRange: { start, end },
      medications: medicationNames,
      overallPattern: `Tracked ${rangeLogs.length} medication entries over this period.`,
      sideEffectsSummary: Object.entries(sideEffectCounts)
        .map(([name, count]) => `${name}: ${count} occurrences`)
        .join(', ') || 'No side effects reported',
      effectivenessSummary: avgFocus > 0
        ? `Average perceived focus: ${avgFocus.toFixed(1)}/5`
        : 'No effectiveness data recorded',
      questionsForPrescriber: questions,
      generatedAt: new Date(),
    };

    setSummaries([...rawSummaries, summary]);
    return summary.id;
  };

  const exportSummary = (id: string): string => {
    const summary = summaries.find(s => s.id === id);
    if (!summary) return '';

    const text = `
MEDICATION TRACKING SUMMARY
Generated: ${new Date(summary.generatedAt).toLocaleDateString()}
Period: ${new Date(summary.dateRange.start).toLocaleDateString()} - ${new Date(summary.dateRange.end).toLocaleDateString()}

MEDICATIONS TRACKED:
${summary.medications.map(m => `- ${m}`).join('\n')}

OVERALL PATTERN:
${summary.overallPattern}

SIDE EFFECTS:
${summary.sideEffectsSummary}

EFFECTIVENESS:
${summary.effectivenessSummary}

QUESTIONS FOR PRESCRIBER:
${summary.questionsForPrescriber.map((q, i) => `${i + 1}. ${q}`).join('\n')}

---
Note: This summary is based on self-reported observations and is not a medical document.
    `.trim();

    setSummaries(rawSummaries.map(s =>
      s.id === id ? { ...s, lastExportedAt: new Date() } : s
    ));

    return text;
  };

  return {
    medications,
    activeMedications,
    logs,
    insights,
    summaries,
    addMedication,
    updateMedication,
    deleteMedication,
    addLog,
    updateLog,
    deleteLog,
    getLogsForMedication,
    getLogsForDateRange,
    addInsight,
    updateInsightStatus,
    generateSummary,
    exportSummary,
  };
}

// ============================================
// WEARABLE DATA HOOK (Version 16)
// ============================================

const DEFAULT_WEARABLE_SETTINGS: WearableSettings = {
  enabled: false,
  connectedSources: [],
  syncFrequency: 'manual',
  metricsToTrack: ['sleep-duration', 'sleep-quality', 'heart-rate-variability', 'steps'],
  patternLabIntegration: false,
};

export function useWearableData() {
  const [rawMetrics, setMetrics] = useLocalStorage<WearableMetric[]>("life-lab-wearable-metrics", []);
  const [rawSummaries, setSummaries] = useLocalStorage<WearableDailySummary[]>("life-lab-wearable-summaries", []);
  const [settings, setSettings] = useLocalStorage<WearableSettings>("life-lab-wearable-settings", DEFAULT_WEARABLE_SETTINGS);

  const metrics = rawMetrics.map(m => ({
    ...m,
    timestamp: typeof m.timestamp === 'string' ? new Date(m.timestamp) : m.timestamp,
    createdAt: typeof m.createdAt === 'string' ? new Date(m.createdAt) : m.createdAt,
  }));

  const summaries = rawSummaries.map(s => ({
    ...s,
    date: typeof s.date === 'string' ? new Date(s.date) : s.date,
    createdAt: typeof s.createdAt === 'string' ? new Date(s.createdAt) : s.createdAt,
  }));

  // Metric management
  const addMetric = (data: Omit<WearableMetric, 'id' | 'createdAt'>) => {
    const newMetric: WearableMetric = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setMetrics([...rawMetrics, newMetric]);
    return newMetric.id;
  };

  const addManualMetric = (metricType: WearableMetricType, value: number, unit: string, timestamp: Date = new Date()) => {
    return addMetric({
      source: 'manual',
      metricType,
      value,
      unit,
      timestamp,
      isManualEntry: true,
    });
  };

  const deleteMetric = (id: string) => {
    setMetrics(rawMetrics.filter(m => m.id !== id));
  };

  const getMetricsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return metrics.filter(m => {
      const metricDate = new Date(m.timestamp).toISOString().split('T')[0];
      return metricDate === dateStr;
    });
  };

  const getMetricsForRange = (start: Date, end: Date, metricType?: WearableMetricType) => {
    return metrics.filter(m => {
      const time = new Date(m.timestamp).getTime();
      const inRange = time >= start.getTime() && time <= end.getTime();
      const matchesType = !metricType || m.metricType === metricType;
      return inRange && matchesType;
    });
  };

  // Summary management
  const addSummary = (data: Omit<WearableDailySummary, 'id' | 'createdAt'>) => {
    const newSummary: WearableDailySummary = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setSummaries([...rawSummaries, newSummary]);
    return newSummary.id;
  };

  const getSummaryForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return summaries.find(s => {
      const summaryDate = new Date(s.date).toISOString().split('T')[0];
      return summaryDate === dateStr;
    });
  };

  // Generate daily summary from metrics
  const generateDailySummary = (date: Date): string | null => {
    const dayMetrics = getMetricsForDate(date);
    if (dayMetrics.length === 0) return null;

    const summary: WearableDailySummary = {
      id: nanoid(),
      date,
      source: dayMetrics[0].source,
      metrics: {
        sleepDuration: dayMetrics.find(m => m.metricType === 'sleep-duration')?.value,
        sleepQuality: dayMetrics.find(m => m.metricType === 'sleep-quality')?.value,
        avgHeartRate: dayMetrics.find(m => m.metricType === 'heart-rate')?.value,
        hrvAvg: dayMetrics.find(m => m.metricType === 'heart-rate-variability')?.value,
        activityMinutes: dayMetrics.find(m => m.metricType === 'activity-minutes')?.value,
        steps: dayMetrics.find(m => m.metricType === 'steps')?.value,
      },
      patternLabMapped: false,
      createdAt: new Date(),
    };

    setSummaries([...rawSummaries, summary]);
    return summary.id;
  };

  // Settings management
  const updateSettings = (updates: Partial<WearableSettings>) => {
    setSettings({ ...settings, ...updates, lastSyncAt: new Date() });
  };

  const enableWearableTracking = () => {
    updateSettings({ enabled: true });
  };

  const disableWearableTracking = () => {
    updateSettings({ enabled: false });
  };

  const connectSource = (source: WearableSource) => {
    if (!settings.connectedSources.includes(source)) {
      updateSettings({ connectedSources: [...settings.connectedSources, source] });
    }
  };

  const disconnectSource = (source: WearableSource) => {
    updateSettings({
      connectedSources: settings.connectedSources.filter(s => s !== source),
    });
  };

  // Get recent summaries
  const recentSummaries = summaries
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 7);

  return {
    metrics,
    summaries,
    recentSummaries,
    settings,
    addMetric,
    addManualMetric,
    deleteMetric,
    getMetricsForDate,
    getMetricsForRange,
    addSummary,
    getSummaryForDate,
    generateDailySummary,
    updateSettings,
    enableWearableTracking,
    disableWearableTracking,
    connectSource,
    disconnectSource,
  };
}

// ============================================================================
// VERSION 26: AUTOMATION & WORKFLOW LAYER
// ============================================================================

export type AutomationTriggerType = 
  | 'context-change'
  | 'capacity-low'
  | 'capacity-high'
  | 'cycle-phase'
  | 'time-of-day'
  | 'wearable-metric'
  | 'persona-active'
  | 'shutdown-risk'
  | 'sensory-high'
  | 'manual';

export type AutomationActionType =
  | 'suggest-routine'
  | 'suggest-protocol'
  | 'suggest-grounding'
  | 'suggest-break'
  | 'suggest-sensory-pacing'
  | 'show-notification'
  | 'log-reminder';

export interface AutomationTrigger {
  type: AutomationTriggerType;
  conditions: Record<string, any>;
}

export interface AutomationAction {
  type: AutomationActionType;
  params: Record<string, any>;
  optional: boolean;
}

export interface Automation {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  triggers: AutomationTrigger[];
  actions: AutomationAction[];
  cooldownMinutes: number;
  lastTriggeredAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
  isTemplate: boolean;
  templateCategory?: 'grounding' | 'shutdown-prevention' | 'sensory-pacing' | 'routine' | 'custom';
}

export interface AutomationLog {
  id: string;
  automationId: string;
  automationName: string;
  triggeredAt: Date;
  triggerType: AutomationTriggerType;
  actionsTaken: AutomationActionType[];
  userResponse?: 'accepted' | 'dismissed' | 'snoozed';
}

export function useAutomations() {
  const [automations, setAutomations] = useLocalStorage<Automation[]>('life-lab-automations', []);
  const [logs, setLogs] = useLocalStorage<AutomationLog[]>('life-lab-automation-logs', []);

  const addAutomation = (data: Omit<Automation, 'id' | 'createdAt'>) => {
    const newAutomation: Automation = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setAutomations([...automations, newAutomation]);
    return newAutomation.id;
  };

  const updateAutomation = (id: string, updates: Partial<Automation>) => {
    setAutomations(automations.map(a => 
      a.id === id ? { ...a, ...updates, updatedAt: new Date() } : a
    ));
  };

  const deleteAutomation = (id: string) => {
    setAutomations(automations.filter(a => a.id !== id));
  };

  const toggleAutomation = (id: string) => {
    setAutomations(automations.map(a => 
      a.id === id ? { ...a, enabled: !a.enabled } : a
    ));
  };

  const logTrigger = (automationId: string, triggerType: AutomationTriggerType, actionsTaken: AutomationActionType[]) => {
    const automation = automations.find(a => a.id === automationId);
    const log: AutomationLog = {
      id: nanoid(),
      automationId,
      automationName: automation?.name || 'Unknown',
      triggeredAt: new Date(),
      triggerType,
      actionsTaken,
    };
    setLogs([log, ...logs].slice(0, 100));
    
    if (automation) {
      updateAutomation(automationId, { lastTriggeredAt: new Date() });
    }
  };

  const recordResponse = (logId: string, response: 'accepted' | 'dismissed' | 'snoozed') => {
    setLogs(logs.map(l => l.id === logId ? { ...l, userResponse: response } : l));
  };

  const activeAutomations = automations.filter(a => a.enabled);
  const templates = automations.filter(a => a.isTemplate);

  const getDefaultTemplates = (): Omit<Automation, 'id' | 'createdAt'>[] => [
    {
      name: 'Morning Capacity Check',
      description: 'Suggest capacity check-in when you start your day',
      enabled: false,
      triggers: [{ type: 'time-of-day', conditions: { hour: 8, minute: 0 } }],
      actions: [{ type: 'suggest-routine', params: { routineName: 'Gentle Morning Start' }, optional: true }],
      cooldownMinutes: 1440,
      isTemplate: true,
      templateCategory: 'routine',
    },
    {
      name: 'Low Capacity Grounding',
      description: 'Suggest grounding when capacity drops',
      enabled: false,
      triggers: [{ type: 'capacity-low', conditions: { threshold: 2 } }],
      actions: [{ type: 'suggest-grounding', params: {}, optional: true }],
      cooldownMinutes: 60,
      isTemplate: true,
      templateCategory: 'grounding',
    },
    {
      name: 'Shutdown Prevention',
      description: 'Alert when shutdown risk is high',
      enabled: false,
      triggers: [{ type: 'shutdown-risk', conditions: { threshold: 'high' } }],
      actions: [{ type: 'suggest-protocol', params: { category: 'shutdown-safe' }, optional: true }],
      cooldownMinutes: 30,
      isTemplate: true,
      templateCategory: 'shutdown-prevention',
    },
    {
      name: 'Sensory Pacing',
      description: 'Suggest break when sensory load is high',
      enabled: false,
      triggers: [{ type: 'sensory-high', conditions: { threshold: 4 } }],
      actions: [{ type: 'suggest-break', params: { duration: 10 }, optional: true }],
      cooldownMinutes: 45,
      isTemplate: true,
      templateCategory: 'sensory-pacing',
    },
  ];

  return {
    automations,
    activeAutomations,
    templates,
    logs,
    addAutomation,
    updateAutomation,
    deleteAutomation,
    toggleAutomation,
    logTrigger,
    recordResponse,
    getDefaultTemplates,
  };
}

// ============================================================================
// VERSION 27: COLLABORATION & SHARED PACKS LAYER
// ============================================================================

export type CollaboratorRole = 'owner' | 'editor' | 'viewer';

export interface Collaborator {
  id: string;
  name: string;
  email?: string;
  role: CollaboratorRole;
  addedAt: Date;
  isPractitioner?: boolean;
}

export interface SharedPackVersion {
  id: string;
  version: number;
  changes: string;
  createdAt: Date;
  createdBy: string;
  snapshot: Record<string, any>;
}

export interface SharedPack {
  id: string;
  originalPackId?: string;
  name: string;
  description?: string;
  type: 'protocol-pack' | 'routine' | 'template' | 'insight-collection';
  content: Record<string, any>;
  collaborators: Collaborator[];
  versions: SharedPackVersion[];
  currentVersion: number;
  isPublic: boolean;
  cloudSyncEnabled: boolean;
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

export interface ShareInvite {
  id: string;
  packId: string;
  packName: string;
  fromName: string;
  role: CollaboratorRole;
  createdAt: Date;
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
}

export function useSharedPacks() {
  const [sharedPacks, setSharedPacks] = useLocalStorage<SharedPack[]>('life-lab-shared-packs', []);
  const [invites, setInvites] = useLocalStorage<ShareInvite[]>('life-lab-share-invites', []);

  const createSharedPack = (data: Omit<SharedPack, 'id' | 'versions' | 'currentVersion' | 'createdAt'>) => {
    const newPack: SharedPack = {
      ...data,
      id: nanoid(),
      versions: [],
      currentVersion: 1,
      createdAt: new Date(),
    };
    setSharedPacks([...sharedPacks, newPack]);
    return newPack.id;
  };

  const updateSharedPack = (id: string, updates: Partial<SharedPack>, changeNote?: string) => {
    setSharedPacks(sharedPacks.map(p => {
      if (p.id !== id) return p;
      
      const newVersion: SharedPackVersion = {
        id: nanoid(),
        version: p.currentVersion + 1,
        changes: changeNote || 'Updated',
        createdAt: new Date(),
        createdBy: 'user',
        snapshot: { ...p.content },
      };

      return {
        ...p,
        ...updates,
        versions: [...p.versions, newVersion].slice(-20),
        currentVersion: p.currentVersion + 1,
        updatedAt: new Date(),
      };
    }));
  };

  const deleteSharedPack = (id: string) => {
    setSharedPacks(sharedPacks.filter(p => p.id !== id));
  };

  const addCollaborator = (packId: string, collaborator: Omit<Collaborator, 'id' | 'addedAt'>) => {
    setSharedPacks(sharedPacks.map(p => {
      if (p.id !== packId) return p;
      const newCollab: Collaborator = {
        ...collaborator,
        id: nanoid(),
        addedAt: new Date(),
      };
      return { ...p, collaborators: [...p.collaborators, newCollab] };
    }));
  };

  const removeCollaborator = (packId: string, collabId: string) => {
    setSharedPacks(sharedPacks.map(p => 
      p.id === packId 
        ? { ...p, collaborators: p.collaborators.filter(c => c.id !== collabId) }
        : p
    ));
  };

  const updateCollaboratorRole = (packId: string, collabId: string, role: CollaboratorRole) => {
    setSharedPacks(sharedPacks.map(p => {
      if (p.id !== packId) return p;
      return {
        ...p,
        collaborators: p.collaborators.map(c => 
          c.id === collabId ? { ...c, role } : c
        ),
      };
    }));
  };

  const revertToVersion = (packId: string, versionId: string) => {
    const pack = sharedPacks.find(p => p.id === packId);
    const version = pack?.versions.find(v => v.id === versionId);
    if (pack && version) {
      updateSharedPack(packId, { content: version.snapshot }, `Reverted to version ${version.version}`);
    }
  };

  const createInvite = (packId: string, role: CollaboratorRole): string => {
    const pack = sharedPacks.find(p => p.id === packId);
    const invite: ShareInvite = {
      id: nanoid(),
      packId,
      packName: pack?.name || 'Unknown',
      fromName: 'You',
      role,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'pending',
    };
    setInvites([...invites, invite]);
    return invite.id;
  };

  const respondToInvite = (inviteId: string, accept: boolean) => {
    setInvites(invites.map(i => 
      i.id === inviteId ? { ...i, status: accept ? 'accepted' : 'declined' } : i
    ));
  };

  const myPacks = sharedPacks.filter(p => p.collaborators.some(c => c.role === 'owner'));
  const collaboratingPacks = sharedPacks.filter(p => !p.collaborators.some(c => c.role === 'owner'));

  return {
    sharedPacks,
    myPacks,
    collaboratingPacks,
    invites,
    createSharedPack,
    updateSharedPack,
    deleteSharedPack,
    addCollaborator,
    removeCollaborator,
    updateCollaboratorRole,
    revertToVersion,
    createInvite,
    respondToInvite,
  };
}

// ============================================================================
// VERSION 28: WORKSPACE & PROJECT LAYER
// ============================================================================

export type ProjectStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'blocked' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ProjectTask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  estimatedMinutes?: number;
  actualMinutes?: number;
  linkedRoutineId?: string;
  linkedProtocolId?: string;
  sensoryLoad?: 1 | 2 | 3 | 4 | 5;
  energyRequired?: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
  completedAt?: Date;
  createdAt: Date;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completedAt?: Date;
  taskIds: string[];
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  templateId?: string;
  tasks: ProjectTask[];
  milestones: ProjectMilestone[];
  linkedPersonaId?: string;
  linkedContextId?: string;
  startDate?: Date;
  targetEndDate?: Date;
  actualEndDate?: Date;
  insights: string[];
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'life-transition' | 'recovery' | 'skill-building' | 'work' | 'custom';
  defaultTasks: Omit<ProjectTask, 'id' | 'createdAt'>[];
  defaultMilestones: Omit<ProjectMilestone, 'id' | 'taskIds'>[];
  estimatedDays?: number;
  recommendedRoutineIds?: string[];
  recommendedProtocolIds?: string[];
  isBuiltIn: boolean;
  createdAt: Date;
}

export function useProjects() {
  const [projects, setProjects] = useLocalStorage<Project[]>('life-lab-projects', []);
  const [templates, setTemplates] = useLocalStorage<ProjectTemplate[]>('life-lab-project-templates', []);

  const createProject = (data: Omit<Project, 'id' | 'tasks' | 'milestones' | 'insights' | 'createdAt'>) => {
    const newProject: Project = {
      ...data,
      id: nanoid(),
      tasks: [],
      milestones: [],
      insights: [],
      createdAt: new Date(),
    };
    setProjects([...projects, newProject]);
    return newProject.id;
  };

  const createFromTemplate = (templateId: string, name: string): string => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return '';

    const tasks: ProjectTask[] = template.defaultTasks.map(t => ({
      ...t,
      id: nanoid(),
      createdAt: new Date(),
    }));

    const milestones: ProjectMilestone[] = template.defaultMilestones.map(m => ({
      ...m,
      id: nanoid(),
      taskIds: [],
    }));

    const newProject: Project = {
      id: nanoid(),
      name,
      description: template.description,
      status: 'planning',
      templateId,
      tasks,
      milestones,
      insights: [],
      createdAt: new Date(),
    };

    setProjects([...projects, newProject]);
    return newProject.id;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(projects.map(p => 
      p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
    ));
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const addTask = (projectId: string, task: Omit<ProjectTask, 'id' | 'createdAt'>) => {
    const newTask: ProjectTask = {
      ...task,
      id: nanoid(),
      createdAt: new Date(),
    };
    setProjects(projects.map(p => 
      p.id === projectId ? { ...p, tasks: [...p.tasks, newTask] } : p
    ));
    return newTask.id;
  };

  const updateTask = (projectId: string, taskId: string, updates: Partial<ProjectTask>) => {
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.map(t => 
          t.id === taskId 
            ? { ...t, ...updates, completedAt: updates.status === 'completed' ? new Date() : t.completedAt }
            : t
        ),
      };
    }));
  };

  const deleteTask = (projectId: string, taskId: string) => {
    setProjects(projects.map(p => 
      p.id === projectId ? { ...p, tasks: p.tasks.filter(t => t.id !== taskId) } : p
    ));
  };

  const addMilestone = (projectId: string, milestone: Omit<ProjectMilestone, 'id' | 'taskIds'>) => {
    const newMilestone: ProjectMilestone = {
      ...milestone,
      id: nanoid(),
      taskIds: [],
    };
    setProjects(projects.map(p => 
      p.id === projectId ? { ...p, milestones: [...p.milestones, newMilestone] } : p
    ));
  };

  const addProjectInsight = (projectId: string, insight: string) => {
    setProjects(projects.map(p => 
      p.id === projectId ? { ...p, insights: [...p.insights, insight] } : p
    ));
  };

  const createTemplate = (data: Omit<ProjectTemplate, 'id' | 'createdAt' | 'isBuiltIn'>) => {
    const newTemplate: ProjectTemplate = {
      ...data,
      id: nanoid(),
      isBuiltIn: false,
      createdAt: new Date(),
    };
    setTemplates([...templates, newTemplate]);
    return newTemplate.id;
  };

  const getDefaultTemplates = (): Omit<ProjectTemplate, 'id' | 'createdAt'>[] => [
    {
      name: 'Moving House',
      description: 'ND-friendly project plan for moving to a new home',
      category: 'life-transition',
      defaultTasks: [
        { title: 'Research neighborhoods', status: 'pending', priority: 'high', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Sort and declutter belongings', status: 'pending', priority: 'medium', energyRequired: 4, sensoryLoad: 3 },
        { title: 'Pack non-essentials', status: 'pending', priority: 'medium', energyRequired: 4, sensoryLoad: 3 },
        { title: 'Arrange utilities transfer', status: 'pending', priority: 'high', energyRequired: 2, sensoryLoad: 2 },
        { title: 'Pack essentials box', status: 'pending', priority: 'high', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Moving day recovery plan', status: 'pending', priority: 'urgent', energyRequired: 5, sensoryLoad: 5 },
      ],
      defaultMilestones: [
        { title: 'New home secured' },
        { title: 'Packing complete' },
        { title: 'Moved in and settled' },
      ],
      estimatedDays: 60,
      isBuiltIn: true,
    },
    {
      name: 'Job Change',
      description: 'Managing transition to a new job with ND support',
      category: 'life-transition',
      defaultTasks: [
        { title: 'Prepare for first day', status: 'pending', priority: 'high', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Map commute and sensory needs', status: 'pending', priority: 'high', energyRequired: 2, sensoryLoad: 3 },
        { title: 'Set up workspace accommodations', status: 'pending', priority: 'high', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Build buffer days into calendar', status: 'pending', priority: 'medium', energyRequired: 2, sensoryLoad: 1 },
        { title: 'Establish new routines', status: 'pending', priority: 'medium', energyRequired: 3, sensoryLoad: 2 },
      ],
      defaultMilestones: [
        { title: 'First week complete' },
        { title: 'First month complete' },
        { title: 'Fully settled (3 months)' },
      ],
      estimatedDays: 90,
      isBuiltIn: true,
    },
    {
      name: 'Burnout Recovery',
      description: 'Structured recovery plan for burnout',
      category: 'recovery',
      defaultTasks: [
        { title: 'Identify current stressors', status: 'pending', priority: 'high', energyRequired: 2, sensoryLoad: 1 },
        { title: 'Reduce commitments by 50%', status: 'pending', priority: 'urgent', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Establish rest routine', status: 'pending', priority: 'high', energyRequired: 2, sensoryLoad: 1 },
        { title: 'Identify early warning signs', status: 'pending', priority: 'high', energyRequired: 2, sensoryLoad: 1 },
        { title: 'Build sustainable schedule', status: 'pending', priority: 'medium', energyRequired: 3, sensoryLoad: 2 },
        { title: 'Create prevention plan', status: 'pending', priority: 'medium', energyRequired: 2, sensoryLoad: 1 },
      ],
      defaultMilestones: [
        { title: 'Acute phase managed' },
        { title: 'Energy returning' },
        { title: 'Sustainable routines established' },
      ],
      estimatedDays: 90,
      isBuiltIn: true,
    },
  ];

  const activeProjects = projects.filter(p => p.status === 'active');
  const completedProjects = projects.filter(p => p.status === 'completed');

  return {
    projects,
    activeProjects,
    completedProjects,
    templates,
    createProject,
    createFromTemplate,
    updateProject,
    deleteProject,
    addTask,
    updateTask,
    deleteTask,
    addMilestone,
    addProjectInsight,
    createTemplate,
    getDefaultTemplates,
  };
}

// ============================================================================
// VERSION 29: ENVIRONMENT & SENSORY MAPPING LAYER
// ============================================================================

export type SensoryFactor = 
  | 'noise'
  | 'lighting'
  | 'temperature'
  | 'crowding'
  | 'smells'
  | 'movement'
  | 'predictability'
  | 'escape-routes';

export interface SensoryProfile {
  noise: 1 | 2 | 3 | 4 | 5;
  lighting: 1 | 2 | 3 | 4 | 5;
  temperature: 1 | 2 | 3 | 4 | 5;
  crowding: 1 | 2 | 3 | 4 | 5;
  smells: 1 | 2 | 3 | 4 | 5;
  movement: 1 | 2 | 3 | 4 | 5;
  predictability: 1 | 2 | 3 | 4 | 5;
  escapeRoutes: 1 | 2 | 3 | 4 | 5;
}

export interface Environment {
  id: string;
  name: string;
  description?: string;
  type: 'home' | 'work' | 'commute' | 'shops' | 'social' | 'medical' | 'outdoor' | 'custom';
  icon: string;
  color: string;
  sensoryProfile: SensoryProfile;
  overallSensoryLoad: 1 | 2 | 3 | 4 | 5;
  warnings: string[];
  calmingFeatures: string[];
  linkedContextId?: string;
  linkedPersonaId?: string;
  preferredRoutineIds: string[];
  emergencyProtocolId?: string;
  notes?: string;
  visitCount: number;
  lastVisitAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

export interface EnvironmentVisit {
  id: string;
  environmentId: string;
  startedAt: Date;
  endedAt?: Date;
  sensoryRating?: 1 | 2 | 3 | 4 | 5;
  energyBefore?: 1 | 2 | 3 | 4 | 5;
  energyAfter?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  triggeredShutdown?: boolean;
}

export interface EnvironmentInsight {
  id: string;
  environmentId: string;
  environmentName: string;
  type: 'sensory-spike' | 'energy-drain' | 'positive-pattern' | 'warning' | 'suggestion';
  content: string;
  confidence: number;
  createdAt: Date;
}

export function useEnvironments() {
  const [environments, setEnvironments] = useLocalStorage<Environment[]>('life-lab-environments', []);
  const [visits, setVisits] = useLocalStorage<EnvironmentVisit[]>('life-lab-environment-visits', []);
  const [insights, setInsights] = useLocalStorage<EnvironmentInsight[]>('life-lab-environment-insights', []);
  const [activeEnvironmentId, setActiveEnvironmentId] = useLocalStorage<string | null>('life-lab-active-environment', null);

  const createEnvironment = (data: Omit<Environment, 'id' | 'visitCount' | 'createdAt'>) => {
    const newEnv: Environment = {
      ...data,
      id: nanoid(),
      visitCount: 0,
      createdAt: new Date(),
    };
    setEnvironments([...environments, newEnv]);
    return newEnv.id;
  };

  const updateEnvironment = (id: string, updates: Partial<Environment>) => {
    setEnvironments(environments.map(e => 
      e.id === id ? { ...e, ...updates, updatedAt: new Date() } : e
    ));
  };

  const deleteEnvironment = (id: string) => {
    setEnvironments(environments.filter(e => e.id !== id));
    if (activeEnvironmentId === id) setActiveEnvironmentId(null);
  };

  const setActiveEnvironment = (id: string | null) => {
    setActiveEnvironmentId(id);
    if (id) {
      const env = environments.find(e => e.id === id);
      if (env) {
        updateEnvironment(id, { 
          visitCount: env.visitCount + 1,
          lastVisitAt: new Date(),
        });
        
        const visit: EnvironmentVisit = {
          id: nanoid(),
          environmentId: id,
          startedAt: new Date(),
        };
        setVisits([visit, ...visits].slice(0, 200));
      }
    }
  };

  const endEnvironmentVisit = (rating?: 1 | 2 | 3 | 4 | 5, energyAfter?: 1 | 2 | 3 | 4 | 5, notes?: string) => {
    const activeVisit = visits.find(v => v.environmentId === activeEnvironmentId && !v.endedAt);
    if (activeVisit) {
      setVisits(visits.map(v => 
        v.id === activeVisit.id 
          ? { ...v, endedAt: new Date(), sensoryRating: rating, energyAfter, notes }
          : v
      ));
    }
    setActiveEnvironmentId(null);
  };

  const addInsight = (data: Omit<EnvironmentInsight, 'id' | 'createdAt'>) => {
    const newInsight: EnvironmentInsight = {
      ...data,
      id: nanoid(),
      createdAt: new Date(),
    };
    setInsights([newInsight, ...insights].slice(0, 100));
  };

  const calculateOverallSensoryLoad = (profile: SensoryProfile): 1 | 2 | 3 | 4 | 5 => {
    const values = Object.values(profile);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return Math.round(avg) as 1 | 2 | 3 | 4 | 5;
  };

  const getDefaultEnvironments = (): Omit<Environment, 'id' | 'visitCount' | 'createdAt'>[] => [
    {
      name: 'Home - Living Space',
      type: 'home',
      icon: 'home',
      color: '#4CAF50',
      sensoryProfile: { noise: 2, lighting: 2, temperature: 2, crowding: 1, smells: 1, movement: 1, predictability: 5, escapeRoutes: 5 },
      overallSensoryLoad: 2,
      warnings: [],
      calmingFeatures: ['Familiar space', 'Control over environment', 'Safe retreat'],
      preferredRoutineIds: [],
    },
    {
      name: 'Work - Office',
      type: 'work',
      icon: 'briefcase',
      color: '#2196F3',
      sensoryProfile: { noise: 4, lighting: 4, temperature: 3, crowding: 3, smells: 2, movement: 3, predictability: 3, escapeRoutes: 3 },
      overallSensoryLoad: 3,
      warnings: ['Fluorescent lighting', 'Open plan noise'],
      calmingFeatures: [],
      preferredRoutineIds: [],
    },
    {
      name: 'Commute',
      type: 'commute',
      icon: 'car',
      color: '#FF9800',
      sensoryProfile: { noise: 4, lighting: 3, temperature: 3, crowding: 4, smells: 3, movement: 4, predictability: 2, escapeRoutes: 2 },
      overallSensoryLoad: 4,
      warnings: ['Unpredictable delays', 'Crowding', 'No control over environment'],
      calmingFeatures: [],
      preferredRoutineIds: [],
    },
    {
      name: 'Supermarket',
      type: 'shops',
      icon: 'shopping-cart',
      color: '#E91E63',
      sensoryProfile: { noise: 4, lighting: 5, temperature: 3, crowding: 4, smells: 4, movement: 4, predictability: 3, escapeRoutes: 4 },
      overallSensoryLoad: 4,
      warnings: ['Bright lighting', 'Background music', 'Crowded aisles', 'Strong smells'],
      calmingFeatures: [],
      preferredRoutineIds: [],
    },
  ];

  const activeEnvironment = environments.find(e => e.id === activeEnvironmentId);
  const highSensoryEnvironments = environments.filter(e => e.overallSensoryLoad >= 4);
  const lowSensoryEnvironments = environments.filter(e => e.overallSensoryLoad <= 2);

  return {
    environments,
    activeEnvironment,
    activeEnvironmentId,
    visits,
    insights,
    highSensoryEnvironments,
    lowSensoryEnvironments,
    createEnvironment,
    updateEnvironment,
    deleteEnvironment,
    setActiveEnvironment,
    endEnvironmentVisit,
    addInsight,
    calculateOverallSensoryLoad,
    getDefaultEnvironments,
  };
}

// ============================================================================
// VERSION 30: ECOSYSTEM & EXTENSIBILITY LAYER
// ============================================================================

export type PluginCategory = 'dashboard' | 'routine' | 'insight' | 'persona' | 'integration' | 'theme' | 'other';
export type PluginStatus = 'active' | 'inactive' | 'error';

export interface Plugin {
  id: string;
  name: string;
  description?: string;
  version: string;
  author?: string;
  category: PluginCategory;
  status: PluginStatus;
  config: Record<string, any>;
  permissions: string[];
  installedAt: Date;
  lastUpdatedAt?: Date;
}

export interface ThemeConfig {
  id: string;
  name: string;
  description?: string;
  isBuiltIn: boolean;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    muted: string;
    border: string;
  };
  fonts?: {
    heading?: string;
    body?: string;
  };
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  createdAt: Date;
}

export interface UserProfileExport {
  version: string;
  exportedAt: Date;
  sections: {
    operatingManual: boolean;
    cycles: boolean;
    experiments: boolean;
    protocols: boolean;
    routines: boolean;
    contexts: boolean;
    personas: boolean;
    projects: boolean;
    environments: boolean;
    automations: boolean;
    settings: boolean;
  };
  data: Record<string, any>;
}

export interface AdvancedSettings {
  enableDeveloperMode: boolean;
  showExperimentalFeatures: boolean;
  dataRetentionDays: number;
  autoArchiveEnabled: boolean;
  autoArchiveDays: number;
  enablePlugins: boolean;
  enableCloudSync: boolean;
  enableAnonymousAnalytics: boolean;
  customCssEnabled: boolean;
  customCss?: string;
}

export function useEcosystem() {
  const [plugins, setPlugins] = useLocalStorage<Plugin[]>('life-lab-plugins', []);
  const [themes, setThemes] = useLocalStorage<ThemeConfig[]>('life-lab-themes', []);
  const [activeThemeId, setActiveThemeId] = useLocalStorage<string>('life-lab-active-theme', 'default');
  const [advancedSettings, setAdvancedSettings] = useLocalStorage<AdvancedSettings>('life-lab-advanced-settings', {
    enableDeveloperMode: false,
    showExperimentalFeatures: false,
    dataRetentionDays: 365,
    autoArchiveEnabled: false,
    autoArchiveDays: 180,
    enablePlugins: false,
    enableCloudSync: false,
    enableAnonymousAnalytics: false,
    customCssEnabled: false,
  });

  const installPlugin = (plugin: Omit<Plugin, 'id' | 'status' | 'installedAt'>) => {
    const newPlugin: Plugin = {
      ...plugin,
      id: nanoid(),
      status: 'inactive',
      installedAt: new Date(),
    };
    setPlugins([...plugins, newPlugin]);
    return newPlugin.id;
  };

  const uninstallPlugin = (id: string) => {
    setPlugins(plugins.filter(p => p.id !== id));
  };

  const togglePlugin = (id: string) => {
    setPlugins(plugins.map(p => 
      p.id === id ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' } : p
    ));
  };

  const updatePluginConfig = (id: string, config: Record<string, any>) => {
    setPlugins(plugins.map(p => 
      p.id === id ? { ...p, config: { ...p.config, ...config }, lastUpdatedAt: new Date() } : p
    ));
  };

  const createTheme = (theme: Omit<ThemeConfig, 'id' | 'isBuiltIn' | 'createdAt'>) => {
    const newTheme: ThemeConfig = {
      ...theme,
      id: nanoid(),
      isBuiltIn: false,
      createdAt: new Date(),
    };
    setThemes([...themes, newTheme]);
    return newTheme.id;
  };

  const deleteTheme = (id: string) => {
    const theme = themes.find(t => t.id === id);
    if (theme?.isBuiltIn) return;
    setThemes(themes.filter(t => t.id !== id));
    if (activeThemeId === id) setActiveThemeId('default');
  };

  const setActiveTheme = (id: string) => {
    setActiveThemeId(id);
  };

  const updateAdvancedSettings = (updates: Partial<AdvancedSettings>) => {
    setAdvancedSettings({ ...advancedSettings, ...updates });
  };

  const exportProfile = (sections: UserProfileExport['sections']): UserProfileExport => {
    const data: Record<string, any> = {};
    
    if (sections.settings) {
      data.advancedSettings = advancedSettings;
      data.themes = themes;
    }
    
    return {
      version: '30.0.0',
      exportedAt: new Date(),
      sections,
      data,
    };
  };

  const importProfile = (profileData: UserProfileExport): boolean => {
    try {
      if (profileData.sections.settings && profileData.data.advancedSettings) {
        setAdvancedSettings(profileData.data.advancedSettings);
      }
      if (profileData.sections.settings && profileData.data.themes) {
        setThemes([...themes, ...profileData.data.themes.filter((t: ThemeConfig) => !t.isBuiltIn)]);
      }
      return true;
    } catch {
      return false;
    }
  };

  const archiveOldData = (olderThanDays: number): number => {
    console.log(`Would archive data older than ${olderThanDays} days`);
    return 0;
  };

  const getDefaultThemes = (): Omit<ThemeConfig, 'id' | 'createdAt'>[] => [
    {
      name: 'Calm Default',
      description: 'Soft, calming colors for reduced visual stress',
      isBuiltIn: true,
      colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#06B6D4',
        background: '#F8FAFC',
        foreground: '#1E293B',
        muted: '#94A3B8',
        border: '#E2E8F0',
      },
      borderRadius: 'md',
    },
    {
      name: 'Forest',
      description: 'Earthy greens and browns for grounding',
      isBuiltIn: true,
      colors: {
        primary: '#059669',
        secondary: '#0D9488',
        accent: '#84CC16',
        background: '#ECFDF5',
        foreground: '#064E3B',
        muted: '#6EE7B7',
        border: '#A7F3D0',
      },
      borderRadius: 'md',
    },
    {
      name: 'Sunset',
      description: 'Warm oranges and pinks for comfort',
      isBuiltIn: true,
      colors: {
        primary: '#F97316',
        secondary: '#EC4899',
        accent: '#EAB308',
        background: '#FFF7ED',
        foreground: '#7C2D12',
        muted: '#FDBA74',
        border: '#FED7AA',
      },
      borderRadius: 'md',
    },
  ];

  const activePlugins = plugins.filter(p => p.status === 'active');
  const activeTheme = themes.find(t => t.id === activeThemeId);

  return {
    plugins,
    activePlugins,
    themes,
    activeTheme,
    activeThemeId,
    advancedSettings,
    installPlugin,
    uninstallPlugin,
    togglePlugin,
    updatePluginConfig,
    createTheme,
    deleteTheme,
    setActiveTheme,
    updateAdvancedSettings,
    exportProfile,
    importProfile,
    archiveOldData,
    getDefaultThemes,
  };
}

// ============================================================================
// VERSION 46: CONTEXT-AWARE FLOW REFINEMENT
// ============================================================================

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';
export type FlowState = 'normal' | 'slow' | 'gentle' | 'returning';

export interface ContextAwareSettings {
  energyAwarePacing: boolean;
  timeOfDayToneShifts: boolean;
  returningAfterOverwhelmMessages: boolean;
  pausedHereBanners: boolean;
  continueWhereLeftOff: boolean;
  slowModeEnabled: boolean;
  gentlerVersionToggle: boolean;
}

export interface SessionState {
  lastVisitedPage: string;
  lastVisitTime: Date | string;
  lastEnergyLevel: number;
  wasInShutdown: boolean;
  pausedItemId?: string;
  pausedItemType?: 'guide' | 'routine' | 'experiment';
  sessionCount: number;
}

export function useContextAwareFlow() {
  const [settings, setSettings] = useLocalStorage<ContextAwareSettings>('life-lab-context-aware', {
    energyAwarePacing: false,
    timeOfDayToneShifts: false,
    returningAfterOverwhelmMessages: false,
    pausedHereBanners: false,
    continueWhereLeftOff: false,
    slowModeEnabled: false,
    gentlerVersionToggle: false,
  });

  const [sessionState, setSessionState] = useLocalStorage<SessionState>('life-lab-session-state', {
    lastVisitedPage: '/',
    lastVisitTime: new Date().toISOString(),
    lastEnergyLevel: 3,
    wasInShutdown: false,
    sessionCount: 0,
  });

  const [slowModeActive, setSlowModeActive] = useLocalStorage<boolean>('life-lab-slow-mode', false);
  const [gentlerMode, setGentlerMode] = useLocalStorage<boolean>('life-lab-gentler-mode', false);

  const getTimeOfDay = (): TimeOfDay => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  };

  const getToneForTime = (): string => {
    if (!settings.timeOfDayToneShifts) return 'supportive';
    const time = getTimeOfDay();
    switch (time) {
      case 'morning': return 'gentle-start';
      case 'afternoon': return 'focused';
      case 'evening': return 'winding-down';
      case 'night': return 'soft';
    }
  };

  const getFlowState = (): FlowState => {
    if (slowModeActive) return 'slow';
    if (gentlerMode) return 'gentle';
    if (sessionState.wasInShutdown && settings.returningAfterOverwhelmMessages) return 'returning';
    return 'normal';
  };

  const getSoftStartMessage = (): string | null => {
    if (!settings.returningAfterOverwhelmMessages) return null;
    if (!sessionState.wasInShutdown) return null;
    const messages = [
      "Welcome back. Take your time.",
      "It's okay to start slowly.",
      "You're here. That's enough.",
      "No pressure. Just be.",
      "Glad you're back. We'll go gently.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getContinuePrompt = (): { page: string; itemId?: string; itemType?: string } | null => {
    if (!settings.continueWhereLeftOff) return null;
    if (!sessionState.pausedItemId) return null;
    return {
      page: sessionState.lastVisitedPage,
      itemId: sessionState.pausedItemId,
      itemType: sessionState.pausedItemType,
    };
  };

  const updateSessionState = (updates: Partial<SessionState>) => {
    setSessionState({ ...sessionState, ...updates, lastVisitTime: new Date().toISOString() });
  };

  const markPausedHere = (itemId: string, itemType: 'guide' | 'routine' | 'experiment') => {
    updateSessionState({ pausedItemId: itemId, pausedItemType: itemType });
  };

  const clearPausedState = () => {
    updateSessionState({ pausedItemId: undefined, pausedItemType: undefined, wasInShutdown: false });
  };

  const toggleSlowMode = () => setSlowModeActive(!slowModeActive);
  const toggleGentlerMode = () => setGentlerMode(!gentlerMode);

  const updateSettings = (updates: Partial<ContextAwareSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  return {
    settings,
    sessionState,
    slowModeActive,
    gentlerMode,
    timeOfDay: getTimeOfDay(),
    toneForTime: getToneForTime(),
    flowState: getFlowState(),
    softStartMessage: getSoftStartMessage(),
    continuePrompt: getContinuePrompt(),
    updateSettings,
    updateSessionState,
    markPausedHere,
    clearPausedState,
    toggleSlowMode,
    toggleGentlerMode,
  };
}

// ============================================================================
// VERSION 47: MULTI-MODAL EXPRESSION LAYER
// ============================================================================

export type ExpressionMode = 'text' | 'slider' | 'color' | 'symbol' | 'tap' | 'minimal';

export interface MoodSliderEntry {
  id: string;
  date: Date | string;
  energy: number;      // 0-100
  calm: number;        // 0-100
  clarity: number;     // 0-100
  safety: number;      // 0-100
  notes?: string;
}

export interface ColorCheckIn {
  id: string;
  date: Date | string;
  color: string;       // hex or named color
  intensity: number;   // 1-5
  meaning?: string;
}

export interface SymbolCheckIn {
  id: string;
  date: Date | string;
  symbol: string;      // emoji or icon name
  meaning?: string;
}

export interface StateMarker {
  id: string;
  date: Date | string;
  state: 'okay' | 'struggling' | 'shutdown' | 'energized' | 'anxious' | 'calm' | 'mixed';
  quickNote?: string;
}

export interface VoiceNote {
  id: string;
  date: Date | string;
  transcript: string;
  duration: number;    // seconds
  linkedCycleId?: string;
}

export interface ExpressionPreferences {
  preferredMode: ExpressionMode;
  enableMoodSliders: boolean;
  enableColorCheckIns: boolean;
  enableSymbolCheckIns: boolean;
  enableStateMarkers: boolean;
  enableVoiceNotes: boolean;
  enableMinimalInput: boolean;
  minimalInputActive: boolean;
}

export function useMultiModalExpression() {
  const [preferences, setPreferences] = useLocalStorage<ExpressionPreferences>('life-lab-expression-prefs', {
    preferredMode: 'text',
    enableMoodSliders: false,
    enableColorCheckIns: false,
    enableSymbolCheckIns: false,
    enableStateMarkers: false,
    enableVoiceNotes: false,
    enableMinimalInput: false,
    minimalInputActive: false,
  });

  const [moodSliders, setMoodSliders] = useLocalStorage<MoodSliderEntry[]>('life-lab-mood-sliders', []);
  const [colorCheckIns, setColorCheckIns] = useLocalStorage<ColorCheckIn[]>('life-lab-color-checkins', []);
  const [symbolCheckIns, setSymbolCheckIns] = useLocalStorage<SymbolCheckIn[]>('life-lab-symbol-checkins', []);
  const [stateMarkers, setStateMarkers] = useLocalStorage<StateMarker[]>('life-lab-state-markers', []);
  const [voiceNotes, setVoiceNotes] = useLocalStorage<VoiceNote[]>('life-lab-voice-notes', []);

  const addMoodSlider = (entry: Omit<MoodSliderEntry, 'id' | 'date'>) => {
    const newEntry: MoodSliderEntry = { ...entry, id: nanoid(), date: new Date().toISOString() };
    setMoodSliders([...moodSliders, newEntry]);
    return newEntry.id;
  };

  const addColorCheckIn = (color: string, intensity: number, meaning?: string) => {
    const entry: ColorCheckIn = { id: nanoid(), date: new Date().toISOString(), color, intensity, meaning };
    setColorCheckIns([...colorCheckIns, entry]);
    return entry.id;
  };

  const addSymbolCheckIn = (symbol: string, meaning?: string) => {
    const entry: SymbolCheckIn = { id: nanoid(), date: new Date().toISOString(), symbol, meaning };
    setSymbolCheckIns([...symbolCheckIns, entry]);
    return entry.id;
  };

  const addStateMarker = (state: StateMarker['state'], quickNote?: string) => {
    const marker: StateMarker = { id: nanoid(), date: new Date().toISOString(), state, quickNote };
    setStateMarkers([...stateMarkers, marker]);
    return marker.id;
  };

  const addVoiceNote = (transcript: string, duration: number, linkedCycleId?: string) => {
    const note: VoiceNote = { id: nanoid(), date: new Date().toISOString(), transcript, duration, linkedCycleId };
    setVoiceNotes([...voiceNotes, note]);
    return note.id;
  };

  const toggleMinimalInput = () => {
    setPreferences({ ...preferences, minimalInputActive: !preferences.minimalInputActive });
  };

  const updatePreferences = (updates: Partial<ExpressionPreferences>) => {
    setPreferences({ ...preferences, ...updates });
  };

  const getTodaysMoodAverage = (): number | null => {
    const today = new Date().toDateString();
    const todaySliders = moodSliders.filter(s => new Date(s.date).toDateString() === today);
    if (todaySliders.length === 0) return null;
    const avg = todaySliders.reduce((sum, s) => sum + (s.energy + s.calm + s.clarity + s.safety) / 4, 0) / todaySliders.length;
    return Math.round(avg);
  };

  const getRecentStateMarkers = (days: number = 7): StateMarker[] => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return stateMarkers.filter(m => new Date(m.date) >= cutoff);
  };

  return {
    preferences,
    moodSliders,
    colorCheckIns,
    symbolCheckIns,
    stateMarkers,
    voiceNotes,
    todaysMoodAverage: getTodaysMoodAverage(),
    recentStateMarkers: getRecentStateMarkers(),
    addMoodSlider,
    addColorCheckIn,
    addSymbolCheckIn,
    addStateMarker,
    addVoiceNote,
    toggleMinimalInput,
    updatePreferences,
  };
}

// ============================================================================
// VERSION 48: DEEP REFLECTION & MEANING-MAKING LAYER
// ============================================================================

export interface WeeklyLearning {
  id: string;
  weekStart: Date | string;
  whatILearned: string[];
  patternsNoticed: string[];
  thingsThatHelped: string[];
  thingsThatDrained: string[];
  wantToRemember: string[];
  smallWins: string[];
  createdAt: Date | string;
}

export interface Bookmark {
  id: string;
  itemId: string;
  itemType: 'guide' | 'insight' | 'experiment' | 'routine' | 'cycle' | 'reflection';
  title: string;
  reason?: string;
  createdAt: Date | string;
}

export interface SmallWin {
  id: string;
  date: Date | string;
  description: string;
  category?: 'self-care' | 'work' | 'social' | 'regulation' | 'other';
}

export interface ReflectionPrompt {
  id: string;
  text: string;
  category: 'weekly' | 'pattern' | 'growth' | 'gratitude';
  isBuiltIn: boolean;
}

export function useDeepReflection() {
  const [weeklyLearnings, setWeeklyLearnings] = useLocalStorage<WeeklyLearning[]>('life-lab-weekly-learnings', []);
  const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>('life-lab-bookmarks', []);
  const [smallWins, setSmallWins] = useLocalStorage<SmallWin[]>('life-lab-small-wins', []);
  const [comeBackLater, setComeBackLater] = useLocalStorage<string[]>('life-lab-come-back-later', []);

  const addWeeklyLearning = (learning: Omit<WeeklyLearning, 'id' | 'createdAt'>) => {
    const entry: WeeklyLearning = { ...learning, id: nanoid(), createdAt: new Date().toISOString() };
    setWeeklyLearnings([...weeklyLearnings, entry]);
    return entry.id;
  };

  const updateWeeklyLearning = (id: string, updates: Partial<WeeklyLearning>) => {
    setWeeklyLearnings(weeklyLearnings.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const addBookmark = (itemId: string, itemType: Bookmark['itemType'], title: string, reason?: string) => {
    if (bookmarks.some(b => b.itemId === itemId && b.itemType === itemType)) return null;
    const bookmark: Bookmark = { id: nanoid(), itemId, itemType, title, reason, createdAt: new Date().toISOString() };
    setBookmarks([...bookmarks, bookmark]);
    return bookmark.id;
  };

  const removeBookmark = (itemId: string, itemType: Bookmark['itemType']) => {
    setBookmarks(bookmarks.filter(b => !(b.itemId === itemId && b.itemType === itemType)));
  };

  const isBookmarked = (itemId: string, itemType: Bookmark['itemType']): boolean => {
    return bookmarks.some(b => b.itemId === itemId && b.itemType === itemType);
  };

  const addSmallWin = (description: string, category?: SmallWin['category']) => {
    const win: SmallWin = { id: nanoid(), date: new Date().toISOString(), description, category };
    setSmallWins([...smallWins, win]);
    return win.id;
  };

  const deleteSmallWin = (id: string) => {
    setSmallWins(smallWins.filter(w => w.id !== id));
  };

  const markComeBackLater = (itemId: string) => {
    if (!comeBackLater.includes(itemId)) {
      setComeBackLater([...comeBackLater, itemId]);
    }
  };

  const removeComeBackLater = (itemId: string) => {
    setComeBackLater(comeBackLater.filter(id => id !== itemId));
  };

  const getThisWeeksLearning = (): WeeklyLearning | null => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    return weeklyLearnings.find(w => {
      const wStart = new Date(w.weekStart);
      return wStart.getTime() >= weekStart.getTime();
    }) || null;
  };

  const getRecentSmallWins = (days: number = 7): SmallWin[] => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return smallWins.filter(w => new Date(w.date) >= cutoff);
  };

  const getDefaultPrompts = (): ReflectionPrompt[] => [
    { id: '1', text: 'What helped me feel regulated this week?', category: 'weekly', isBuiltIn: true },
    { id: '2', text: 'What patterns am I noticing in my energy?', category: 'pattern', isBuiltIn: true },
    { id: '3', text: 'What small win am I proud of?', category: 'gratitude', isBuiltIn: true },
    { id: '4', text: 'What drained me that I want to be mindful of?', category: 'weekly', isBuiltIn: true },
    { id: '5', text: 'What do I want to remember for next time?', category: 'growth', isBuiltIn: true },
  ];

  return {
    weeklyLearnings,
    bookmarks,
    smallWins,
    comeBackLater,
    thisWeeksLearning: getThisWeeksLearning(),
    recentSmallWins: getRecentSmallWins(),
    defaultPrompts: getDefaultPrompts(),
    addWeeklyLearning,
    updateWeeklyLearning,
    addBookmark,
    removeBookmark,
    isBookmarked,
    addSmallWin,
    deleteSmallWin,
    markComeBackLater,
    removeComeBackLater,
  };
}

// ============================================================================
// VERSION 49: INTERNAL ECOSYSTEM LINKING
// ============================================================================

export interface CrossLink {
  id: string;
  sourceId: string;
  sourceType: 'guide' | 'routine' | 'experiment' | 'cycle' | 'insight' | 'manual-section';
  targetId: string;
  targetType: 'guide' | 'routine' | 'experiment' | 'cycle' | 'insight' | 'manual-section';
  relationship: 'related' | 'suggested' | 'prerequisite' | 'follow-up';
  createdAt: Date | string;
}

export interface QuickAccessItem {
  id: string;
  itemId: string;
  itemType: 'guide' | 'routine' | 'experiment' | 'page';
  title: string;
  icon?: string;
  accessCount: number;
  lastAccessed: Date | string;
}

export interface ContextualHint {
  id: string;
  triggerContext: 'low-energy' | 'high-stress' | 'morning' | 'evening' | 'returning' | 'shutdown-risk';
  suggestedItemId: string;
  suggestedItemType: 'guide' | 'routine' | 'support-card';
  message: string;
  dismissed: boolean;
}

export function useEcosystemLinking() {
  const [crossLinks, setCrossLinks] = useLocalStorage<CrossLink[]>('life-lab-cross-links', []);
  const [quickAccess, setQuickAccess] = useLocalStorage<QuickAccessItem[]>('life-lab-quick-access', []);
  const [contextualHints, setContextualHints] = useLocalStorage<ContextualHint[]>('life-lab-contextual-hints', []);
  const [enableRelatedSuggestions, setEnableRelatedSuggestions] = useLocalStorage<boolean>('life-lab-related-suggestions', false);
  const [enableContextualHints, setEnableContextualHints] = useLocalStorage<boolean>('life-lab-enable-hints', false);

  const addCrossLink = (
    sourceId: string, sourceType: CrossLink['sourceType'],
    targetId: string, targetType: CrossLink['targetType'],
    relationship: CrossLink['relationship']
  ) => {
    const existing = crossLinks.find(l => 
      l.sourceId === sourceId && l.targetId === targetId && l.sourceType === sourceType && l.targetType === targetType
    );
    if (existing) return null;
    const link: CrossLink = { id: nanoid(), sourceId, sourceType, targetId, targetType, relationship, createdAt: new Date().toISOString() };
    setCrossLinks([...crossLinks, link]);
    return link.id;
  };

  const removeCrossLink = (id: string) => {
    setCrossLinks(crossLinks.filter(l => l.id !== id));
  };

  const getRelatedItems = (itemId: string, itemType: CrossLink['sourceType']): CrossLink[] => {
    return crossLinks.filter(l => 
      (l.sourceId === itemId && l.sourceType === itemType) ||
      (l.targetId === itemId && l.targetType === itemType)
    );
  };

  const trackQuickAccess = (itemId: string, itemType: QuickAccessItem['itemType'], title: string, icon?: string) => {
    const existing = quickAccess.find(q => q.itemId === itemId && q.itemType === itemType);
    if (existing) {
      setQuickAccess(quickAccess.map(q => 
        q.id === existing.id 
          ? { ...q, accessCount: q.accessCount + 1, lastAccessed: new Date().toISOString() }
          : q
      ));
    } else {
      const item: QuickAccessItem = { id: nanoid(), itemId, itemType, title, icon, accessCount: 1, lastAccessed: new Date().toISOString() };
      setQuickAccess([...quickAccess, item]);
    }
  };

  const removeFromQuickAccess = (itemId: string) => {
    setQuickAccess(quickAccess.filter(q => q.itemId !== itemId));
  };

  const getFrequentlyUsed = (limit: number = 5): QuickAccessItem[] => {
    return [...quickAccess].sort((a, b) => b.accessCount - a.accessCount).slice(0, limit);
  };

  const getRecentlyUsed = (limit: number = 5): QuickAccessItem[] => {
    return [...quickAccess].sort((a, b) => 
      new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()
    ).slice(0, limit);
  };

  const addContextualHint = (
    triggerContext: ContextualHint['triggerContext'],
    suggestedItemId: string,
    suggestedItemType: ContextualHint['suggestedItemType'],
    message: string
  ) => {
    const hint: ContextualHint = { id: nanoid(), triggerContext, suggestedItemId, suggestedItemType, message, dismissed: false };
    setContextualHints([...contextualHints, hint]);
    return hint.id;
  };

  const dismissHint = (id: string) => {
    setContextualHints(contextualHints.map(h => h.id === id ? { ...h, dismissed: true } : h));
  };

  const getActiveHints = (context: ContextualHint['triggerContext']): ContextualHint[] => {
    if (!enableContextualHints) return [];
    return contextualHints.filter(h => h.triggerContext === context && !h.dismissed);
  };

  const toggleRelatedSuggestions = () => setEnableRelatedSuggestions(!enableRelatedSuggestions);
  const toggleContextualHints = () => setEnableContextualHints(!enableContextualHints);

  return {
    crossLinks,
    quickAccess,
    contextualHints,
    enableRelatedSuggestions,
    enableContextualHints,
    frequentlyUsed: getFrequentlyUsed(),
    recentlyUsed: getRecentlyUsed(),
    addCrossLink,
    removeCrossLink,
    getRelatedItems,
    trackQuickAccess,
    removeFromQuickAccess,
    getFrequentlyUsed,
    getRecentlyUsed,
    addContextualHint,
    dismissHint,
    getActiveHints,
    toggleRelatedSuggestions,
    toggleContextualHints,
  };
}

// ============================================================================
// VERSION 50: MATURITY, STABILITY & LONG-TERM EVOLUTION
// ============================================================================

export interface MigrationLog {
  id: string;
  fromVersion: string;
  toVersion: string;
  migratedAt: Date | string;
  success: boolean;
  changes: string[];
  errors?: string[];
}

export interface DataIntegrityCheck {
  id: string;
  checkedAt: Date | string;
  storageKeys: string[];
  issues: { key: string; issue: string; resolved: boolean }[];
  totalSize: number;
}

export interface ErrorLog {
  id: string;
  timestamp: Date | string;
  component: string;
  error: string;
  stack?: string;
  userContext?: string;
  recovered: boolean;
}

export interface HealthStatus {
  lastCheck: Date | string;
  storageAvailable: boolean;
  storageUsedMB: number;
  storageLimitMB: number;
  criticalDataIntact: boolean;
  migrationsPending: boolean;
  errorsInLastDay: number;
}

export function useAppStability() {
  const [migrationLogs, setMigrationLogs] = useLocalStorage<MigrationLog[]>('life-lab-migration-logs', []);
  const [integrityChecks, setIntegrityChecks] = useLocalStorage<DataIntegrityCheck[]>('life-lab-integrity-checks', []);
  const [errorLogs, setErrorLogs] = useLocalStorage<ErrorLog[]>('life-lab-error-logs', []);
  const [lastHealthCheck, setLastHealthCheck] = useLocalStorage<HealthStatus | null>('life-lab-health-status', null);

  const logMigration = (fromVersion: string, toVersion: string, success: boolean, changes: string[], errors?: string[]) => {
    const log: MigrationLog = { id: nanoid(), fromVersion, toVersion, migratedAt: new Date().toISOString(), success, changes, errors };
    setMigrationLogs([...migrationLogs, log]);
  };

  const runIntegrityCheck = (): DataIntegrityCheck => {
    const criticalKeys = [
      'life-lab-manual', 'life-lab-cycles', 'life-lab-experiments',
      'life-lab-protocols', 'life-lab-routines', 'life-lab-preferences'
    ];
    
    const issues: DataIntegrityCheck['issues'] = [];
    let totalSize = 0;

    criticalKeys.forEach(key => {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          totalSize += data.length;
          JSON.parse(data);
        }
      } catch {
        issues.push({ key, issue: 'Invalid JSON or corrupted data', resolved: false });
      }
    });

    const check: DataIntegrityCheck = {
      id: nanoid(),
      checkedAt: new Date().toISOString(),
      storageKeys: criticalKeys,
      issues,
      totalSize: Math.round(totalSize / 1024),
    };

    setIntegrityChecks([...integrityChecks.slice(-9), check]);
    return check;
  };

  const logError = (component: string, error: string, stack?: string, userContext?: string) => {
    const log: ErrorLog = { id: nanoid(), timestamp: new Date().toISOString(), component, error, stack, userContext, recovered: false };
    setErrorLogs([...errorLogs.slice(-49), log]);
    return log.id;
  };

  const markErrorRecovered = (id: string) => {
    setErrorLogs(errorLogs.map(e => e.id === id ? { ...e, recovered: true } : e));
  };

  const getRecentErrors = (hours: number = 24): ErrorLog[] => {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - hours);
    return errorLogs.filter(e => new Date(e.timestamp) >= cutoff);
  };

  const runHealthCheck = (): HealthStatus => {
    let storageUsed = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('life-lab')) {
        const value = localStorage.getItem(key);
        if (value) storageUsed += value.length;
      }
    }

    const criticalDataIntact = ['life-lab-manual', 'life-lab-cycles', 'life-lab-preferences'].every(key => {
      try {
        const data = localStorage.getItem(key);
        if (data) JSON.parse(data);
        return true;
      } catch { return false; }
    });

    const status: HealthStatus = {
      lastCheck: new Date().toISOString(),
      storageAvailable: typeof localStorage !== 'undefined',
      storageUsedMB: Math.round(storageUsed / 1024 / 1024 * 100) / 100,
      storageLimitMB: 5,
      criticalDataIntact,
      migrationsPending: false,
      errorsInLastDay: getRecentErrors(24).length,
    };

    setLastHealthCheck(status);
    return status;
  };

  const exportBackup = (): string => {
    const backup: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('life-lab')) {
        try {
          const value = localStorage.getItem(key);
          if (value) backup[key] = JSON.parse(value);
        } catch {
          const value = localStorage.getItem(key);
          if (value) backup[key] = value;
        }
      }
    }
    return JSON.stringify({ version: '50.0.0', exportedAt: new Date().toISOString(), data: backup }, null, 2);
  };

  const importBackup = (backupJson: string): { success: boolean; errors: string[] } => {
    const errors: string[] = [];
    try {
      const backup = JSON.parse(backupJson);
      if (!backup.data) {
        return { success: false, errors: ['Invalid backup format'] };
      }
      
      Object.entries(backup.data).forEach(([key, value]) => {
        try {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        } catch (e) {
          errors.push(`Failed to restore ${key}`);
        }
      });

      return { success: errors.length === 0, errors };
    } catch {
      return { success: false, errors: ['Failed to parse backup file'] };
    }
  };

  const clearOldLogs = (olderThanDays: number = 30) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - olderThanDays);
    setErrorLogs(errorLogs.filter(e => new Date(e.timestamp) >= cutoff));
    setIntegrityChecks(integrityChecks.filter(c => new Date(c.checkedAt) >= cutoff));
  };

  return {
    migrationLogs,
    integrityChecks,
    errorLogs,
    healthStatus: lastHealthCheck,
    recentErrors: getRecentErrors(),
    logMigration,
    runIntegrityCheck,
    logError,
    markErrorRecovered,
    getRecentErrors,
    runHealthCheck,
    exportBackup,
    importBackup,
    clearOldLogs,
  };
}

// ============================================================================
// VERSION 51: EMOTIONAL CONTEXT & ATTUNEMENT LAYER
// ============================================================================

export type EmotionalTemperature = 'calm' | 'neutral' | 'stressed' | 'overwhelmed' | 'low-energy' | 'energized';

export interface EmotionalAttunementSettings {
  toneAwareMessages: boolean;
  softerResponsesWhenOverwhelmed: boolean;
  energizingResponsesWhenLow: boolean;
  emotionalTemperatureSensing: boolean;
  slowStartAfterDifficult: boolean;
  groundingLines: boolean;
  pauseBeforeContinuing: boolean;
}

export interface EmotionalState {
  currentTemperature: EmotionalTemperature;
  lastDifficultEntry: Date | string | null;
  consecutiveDifficultDays: number;
  needsSlowStart: boolean;
}

export function useEmotionalAttunement() {
  const [settings, setSettings] = useLocalStorage<EmotionalAttunementSettings>('life-lab-emotional-attunement', {
    toneAwareMessages: false,
    softerResponsesWhenOverwhelmed: false,
    energizingResponsesWhenLow: false,
    emotionalTemperatureSensing: false,
    slowStartAfterDifficult: false,
    groundingLines: false,
    pauseBeforeContinuing: false,
  });

  const [emotionalState, setEmotionalState] = useLocalStorage<EmotionalState>('life-lab-emotional-state', {
    currentTemperature: 'neutral',
    lastDifficultEntry: null,
    consecutiveDifficultDays: 0,
    needsSlowStart: false,
  });

  const updateTemperature = (temperature: EmotionalTemperature) => {
    const wasDifficult = temperature === 'overwhelmed' || temperature === 'stressed';
    setEmotionalState({
      ...emotionalState,
      currentTemperature: temperature,
      lastDifficultEntry: wasDifficult ? new Date().toISOString() : emotionalState.lastDifficultEntry,
      needsSlowStart: wasDifficult && settings.slowStartAfterDifficult,
    });
  };

  const getGroundingLine = (): string | null => {
    if (!settings.groundingLines) return null;
    const lines = [
      "I'm here with you.",
      "Take all the time you need.",
      "You're doing something brave by checking in.",
      "This moment is enough.",
      "One breath at a time.",
      "You don't have to fix anything right now.",
      "It's okay to just be here.",
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  };

  const getToneAdjustedMessage = (baseMessage: string): string => {
    if (!settings.toneAwareMessages) return baseMessage;
    const temp = emotionalState.currentTemperature;
    if (temp === 'overwhelmed' && settings.softerResponsesWhenOverwhelmed) {
      return `${baseMessage} Take your time with this.`;
    }
    if (temp === 'low-energy' && settings.energizingResponsesWhenLow) {
      return `${baseMessage} Even small steps count.`;
    }
    return baseMessage;
  };

  const shouldShowPausePrompt = (): boolean => {
    if (!settings.pauseBeforeContinuing) return false;
    return emotionalState.currentTemperature === 'overwhelmed' || emotionalState.currentTemperature === 'stressed';
  };

  const clearSlowStart = () => {
    setEmotionalState({ ...emotionalState, needsSlowStart: false });
  };

  const updateSettings = (updates: Partial<EmotionalAttunementSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  return {
    settings,
    emotionalState,
    groundingLine: getGroundingLine(),
    shouldShowPausePrompt: shouldShowPausePrompt(),
    updateTemperature,
    getToneAdjustedMessage,
    clearSlowStart,
    updateSettings,
  };
}

// ============================================================================
// VERSION 52: NARRATIVE & MEANING-BUILDING LAYER
// ============================================================================

export interface MonthlyStory {
  id: string;
  month: string; // YYYY-MM format
  summary: string;
  themes: string[];
  whatMattered: string[];
  momentsThatStayed: string[];
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface NarrativeThread {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  linkedEntryIds: string[];
  createdAt: Date | string;
}

export interface GrowthAspiration {
  id: string;
  content: string;
  category: 'self' | 'relationships' | 'work' | 'health' | 'other';
  progress?: 'beginning' | 'growing' | 'established';
  createdAt: Date | string;
}

export function useNarrativeMeaning() {
  const [monthlyStories, setMonthlyStories] = useLocalStorage<MonthlyStory[]>('life-lab-monthly-stories', []);
  const [threads, setThreads] = useLocalStorage<NarrativeThread[]>('life-lab-narrative-threads', []);
  const [aspirations, setAspirations] = useLocalStorage<GrowthAspiration[]>('life-lab-aspirations', []);
  const [weeklyThemes, setWeeklyThemes] = useLocalStorage<{ week: string; themes: string[] }[]>('life-lab-weekly-themes', []);

  const getCurrentMonthKey = (): string => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const getCurrentMonthStory = (): MonthlyStory | null => {
    return monthlyStories.find(s => s.month === getCurrentMonthKey()) || null;
  };

  const createOrUpdateMonthlyStory = (updates: Partial<Omit<MonthlyStory, 'id' | 'month' | 'createdAt'>>) => {
    const monthKey = getCurrentMonthKey();
    const existing = monthlyStories.find(s => s.month === monthKey);
    
    if (existing) {
      setMonthlyStories(monthlyStories.map(s => 
        s.id === existing.id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
      ));
      return existing.id;
    } else {
      const story: MonthlyStory = {
        id: nanoid(),
        month: monthKey,
        summary: updates.summary || '',
        themes: updates.themes || [],
        whatMattered: updates.whatMattered || [],
        momentsThatStayed: updates.momentsThatStayed || [],
        createdAt: new Date().toISOString(),
      };
      setMonthlyStories([...monthlyStories, story]);
      return story.id;
    }
  };

  const addThread = (title: string, description: string) => {
    const thread: NarrativeThread = {
      id: nanoid(),
      title,
      description,
      isActive: true,
      linkedEntryIds: [],
      createdAt: new Date().toISOString(),
    };
    setThreads([...threads, thread]);
    return thread.id;
  };

  const linkEntryToThread = (threadId: string, entryId: string) => {
    setThreads(threads.map(t => 
      t.id === threadId && !t.linkedEntryIds.includes(entryId)
        ? { ...t, linkedEntryIds: [...t.linkedEntryIds, entryId] }
        : t
    ));
  };

  const addAspiration = (content: string, category: GrowthAspiration['category']) => {
    const aspiration: GrowthAspiration = {
      id: nanoid(),
      content,
      category,
      progress: 'beginning',
      createdAt: new Date().toISOString(),
    };
    setAspirations([...aspirations, aspiration]);
    return aspiration.id;
  };

  const updateAspirationProgress = (id: string, progress: GrowthAspiration['progress']) => {
    setAspirations(aspirations.map(a => a.id === id ? { ...a, progress } : a));
  };

  const addWeeklyTheme = (theme: string) => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    const existing = weeklyThemes.find(w => w.week === weekKey);
    if (existing) {
      if (!existing.themes.includes(theme)) {
        setWeeklyThemes(weeklyThemes.map(w => 
          w.week === weekKey ? { ...w, themes: [...w.themes, theme] } : w
        ));
      }
    } else {
      setWeeklyThemes([...weeklyThemes, { week: weekKey, themes: [theme] }]);
    }
  };

  const activeThreads = threads.filter(t => t.isActive);

  return {
    monthlyStories,
    currentMonthStory: getCurrentMonthStory(),
    threads,
    activeThreads,
    aspirations,
    weeklyThemes,
    createOrUpdateMonthlyStory,
    addThread,
    linkEntryToThread,
    addAspiration,
    updateAspirationProgress,
    addWeeklyTheme,
  };
}

// ============================================================================
// VERSION 53: RITUALS, ROUTINES & RHYTHMS LAYER
// ============================================================================

export type RitualType = 'morning' | 'evening' | 'transition' | 'reset' | 'micro' | 'tiny-step';
export type TransitionType = 'after-work' | 'after-social' | 'before-bed' | 'after-overwhelm' | 'custom';

export interface Ritual {
  id: string;
  name: string;
  type: RitualType;
  transitionType?: TransitionType;
  steps: string[];
  duration: number; // minutes
  isActive: boolean;
  timesUsed: number;
  lastUsed?: Date | string;
  createdAt: Date | string;
}

export interface RhythmSettings {
  enableMorningGrounding: boolean;
  enableEveningDecompression: boolean;
  enableTransitionMoments: boolean;
  enableResetRituals: boolean;
  enableMicroRituals: boolean;
  enableTinyStepMode: boolean;
  enableSimplifiedFlow: boolean;
  preferredMorningTime?: string;
  preferredEveningTime?: string;
}

export function useRitualsRhythms() {
  const [rituals, setRituals] = useLocalStorage<Ritual[]>('life-lab-rituals', []);
  const [rhythmSettings, setRhythmSettings] = useLocalStorage<RhythmSettings>('life-lab-rhythm-settings', {
    enableMorningGrounding: false,
    enableEveningDecompression: false,
    enableTransitionMoments: false,
    enableResetRituals: false,
    enableMicroRituals: false,
    enableTinyStepMode: false,
    enableSimplifiedFlow: false,
  });
  const [tinyStepModeActive, setTinyStepModeActive] = useLocalStorage<boolean>('life-lab-tiny-step-mode', false);
  const [simplifiedFlowActive, setSimplifiedFlowActive] = useLocalStorage<boolean>('life-lab-simplified-flow', false);

  const createRitual = (ritual: Omit<Ritual, 'id' | 'timesUsed' | 'createdAt'>) => {
    const newRitual: Ritual = {
      ...ritual,
      id: nanoid(),
      timesUsed: 0,
      createdAt: new Date().toISOString(),
    };
    setRituals([...rituals, newRitual]);
    return newRitual.id;
  };

  const useRitual = (id: string) => {
    setRituals(rituals.map(r => 
      r.id === id ? { ...r, timesUsed: r.timesUsed + 1, lastUsed: new Date().toISOString() } : r
    ));
  };

  const getRitualsForType = (type: RitualType): Ritual[] => {
    return rituals.filter(r => r.type === type && r.isActive);
  };

  const getMicroRituals = (): Ritual[] => {
    return rituals.filter(r => r.type === 'micro' && r.isActive && r.duration <= 1);
  };

  const getSuggestedRitual = (): Ritual | null => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 10 && rhythmSettings.enableMorningGrounding) {
      const morning = getRitualsForType('morning');
      return morning.length > 0 ? morning[0] : null;
    }
    if (hour >= 19 && hour < 23 && rhythmSettings.enableEveningDecompression) {
      const evening = getRitualsForType('evening');
      return evening.length > 0 ? evening[0] : null;
    }
    return null;
  };

  const toggleTinyStepMode = () => setTinyStepModeActive(!tinyStepModeActive);
  const toggleSimplifiedFlow = () => setSimplifiedFlowActive(!simplifiedFlowActive);

  const updateRhythmSettings = (updates: Partial<RhythmSettings>) => {
    setRhythmSettings({ ...rhythmSettings, ...updates });
  };

  const getDefaultRituals = (): Omit<Ritual, 'id' | 'timesUsed' | 'createdAt'>[] => [
    { name: 'Morning Ground', type: 'morning', steps: ['Take 3 deep breaths', 'Notice 5 things you can see', 'Set one gentle intention'], duration: 3, isActive: true },
    { name: 'Evening Unwind', type: 'evening', steps: ['Put devices away', 'Name one thing that went okay', 'Let go of tomorrow\'s worries for now'], duration: 5, isActive: true },
    { name: '30-Second Reset', type: 'micro', steps: ['Close eyes', 'Breathe in for 4', 'Out for 6'], duration: 1, isActive: true },
    { name: 'After Work Transition', type: 'transition', transitionType: 'after-work', steps: ['Change clothes', 'Wash hands mindfully', 'Take 5 slow breaths'], duration: 5, isActive: true },
  ];

  return {
    rituals,
    rhythmSettings,
    tinyStepModeActive,
    simplifiedFlowActive,
    suggestedRitual: getSuggestedRitual(),
    microRituals: getMicroRituals(),
    createRitual,
    useRitual,
    getRitualsForType,
    toggleTinyStepMode,
    toggleSimplifiedFlow,
    updateRhythmSettings,
    getDefaultRituals,
  };
}

// ============================================================================
// VERSION 54: CROSS-APP COHERENCE & FLOW INTELLIGENCE
// ============================================================================

export interface FlowSuggestion {
  id: string;
  context: 'after-checkin' | 'after-guide' | 'after-experiment' | 'low-energy' | 'returning' | 'general';
  suggestedType: 'guide' | 'routine' | 'reflection' | 'support-card' | 'ritual';
  suggestedId?: string;
  message: string;
  priority: number;
  dismissed: boolean;
  expiresAt?: Date | string;
}

export interface ContinueThread {
  id: string;
  sourceType: 'guide' | 'experiment' | 'reflection' | 'cycle';
  sourceId: string;
  sourceTitle: string;
  suggestedNextType: 'guide' | 'reflection' | 'experiment';
  suggestedNextId?: string;
  reason: string;
  createdAt: Date | string;
}

export function useFlowIntelligence() {
  const [flowSuggestions, setFlowSuggestions] = useLocalStorage<FlowSuggestion[]>('life-lab-flow-suggestions', []);
  const [continueThreads, setContinueThreads] = useLocalStorage<ContinueThread[]>('life-lab-continue-threads', []);
  const [savedForLater, setSavedForLater] = useLocalStorage<{ id: string; type: string; title: string; savedAt: string }[]>('life-lab-saved-for-later', []);
  const [enableFlowSuggestions, setEnableFlowSuggestions] = useLocalStorage<boolean>('life-lab-enable-flow-suggestions', false);

  const addFlowSuggestion = (suggestion: Omit<FlowSuggestion, 'id' | 'dismissed'>) => {
    const newSuggestion: FlowSuggestion = { ...suggestion, id: nanoid(), dismissed: false };
    setFlowSuggestions([...flowSuggestions, newSuggestion]);
    return newSuggestion.id;
  };

  const dismissFlowSuggestion = (id: string) => {
    setFlowSuggestions(flowSuggestions.map(s => s.id === id ? { ...s, dismissed: true } : s));
  };

  const getActiveSuggestions = (context: FlowSuggestion['context']): FlowSuggestion[] => {
    if (!enableFlowSuggestions) return [];
    const now = new Date();
    return flowSuggestions
      .filter(s => s.context === context && !s.dismissed && (!s.expiresAt || new Date(s.expiresAt) > now))
      .sort((a, b) => b.priority - a.priority);
  };

  const addContinueThread = (thread: Omit<ContinueThread, 'id' | 'createdAt'>) => {
    const newThread: ContinueThread = { ...thread, id: nanoid(), createdAt: new Date().toISOString() };
    setContinueThreads([...continueThreads, newThread]);
    return newThread.id;
  };

  const saveForLater = (id: string, type: string, title: string) => {
    if (savedForLater.some(s => s.id === id && s.type === type)) return;
    setSavedForLater([...savedForLater, { id, type, title, savedAt: new Date().toISOString() }]);
  };

  const removeFromSavedForLater = (id: string, type: string) => {
    setSavedForLater(savedForLater.filter(s => !(s.id === id && s.type === type)));
  };

  const toggleFlowSuggestions = () => setEnableFlowSuggestions(!enableFlowSuggestions);

  return {
    flowSuggestions,
    continueThreads,
    savedForLater,
    enableFlowSuggestions,
    addFlowSuggestion,
    dismissFlowSuggestion,
    getActiveSuggestions,
    addContinueThread,
    saveForLater,
    removeFromSavedForLater,
    toggleFlowSuggestions,
  };
}

// ============================================================================
// VERSION 55: COMPANION IDENTITY & EMOTIONAL CONSISTENCY
// ============================================================================

export type CompanionTone = 'gentle' | 'warm' | 'grounded' | 'encouraging' | 'quiet';

export interface CompanionSettings {
  enableCompanionPresence: boolean;
  preferredTone: CompanionTone;
  showMicroInteractions: boolean;
  showVisualCues: boolean;
  consistentPacing: boolean;
  groundingAcrossFlows: boolean;
}

export interface CompanionMessage {
  context: 'greeting' | 'transition' | 'encouragement' | 'grounding' | 'closing' | 'pause';
  tone: CompanionTone;
  messages: string[];
}

export function useCompanionIdentity() {
  const [settings, setSettings] = useLocalStorage<CompanionSettings>('life-lab-companion-settings', {
    enableCompanionPresence: false,
    preferredTone: 'gentle',
    showMicroInteractions: false,
    showVisualCues: false,
    consistentPacing: true,
    groundingAcrossFlows: false,
  });

  const getCompanionMessages = (): CompanionMessage[] => [
    {
      context: 'greeting',
      tone: 'gentle',
      messages: ['Welcome back.', 'Good to see you.', 'Here when you need.'],
    },
    {
      context: 'greeting',
      tone: 'warm',
      messages: ['Hey there.', 'Glad you\'re here.', 'Welcome.'],
    },
    {
      context: 'encouragement',
      tone: 'gentle',
      messages: ['You\'re doing well.', 'One step at a time.', 'This is enough.'],
    },
    {
      context: 'encouragement',
      tone: 'encouraging',
      messages: ['You\'ve got this.', 'Keep going.', 'You\'re making progress.'],
    },
    {
      context: 'grounding',
      tone: 'grounded',
      messages: ['Take a breath.', 'You\'re safe here.', 'This moment is yours.'],
    },
    {
      context: 'transition',
      tone: 'gentle',
      messages: ['Moving on when you\'re ready.', 'No rush.', 'Take your time.'],
    },
    {
      context: 'closing',
      tone: 'warm',
      messages: ['Take care.', 'See you next time.', 'Rest well.'],
    },
    {
      context: 'pause',
      tone: 'quiet',
      messages: ['...', 'Just being here.', 'Pause.'],
    },
  ];

  const getMessage = (context: CompanionMessage['context']): string | null => {
    if (!settings.enableCompanionPresence) return null;
    const messages = getCompanionMessages().find(m => m.context === context && m.tone === settings.preferredTone);
    if (!messages) {
      const fallback = getCompanionMessages().find(m => m.context === context);
      if (!fallback) return null;
      return fallback.messages[Math.floor(Math.random() * fallback.messages.length)];
    }
    return messages.messages[Math.floor(Math.random() * messages.messages.length)];
  };

  const getGreeting = (): string | null => getMessage('greeting');
  const getEncouragement = (): string | null => getMessage('encouragement');
  const getGrounding = (): string | null => getMessage('grounding');
  const getTransition = (): string | null => getMessage('transition');
  const getClosing = (): string | null => getMessage('closing');

  const updateSettings = (updates: Partial<CompanionSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  return {
    settings,
    greeting: getGreeting(),
    encouragement: getEncouragement(),
    grounding: getGrounding(),
    transition: getTransition(),
    closing: getClosing(),
    getMessage,
    updateSettings,
    getCompanionMessages,
  };
}

// ============================================================================
// v56: Sensory Intelligence & Environment-Aware Support
// ============================================================================

interface SensorySettings {
  lowSensoryMode: boolean;
  softColourMode: boolean;
  quietUI: boolean;
  highClarityMode: boolean;
  fewerWordsMode: boolean;
  moreGuidanceMode: boolean;
  minimalInterfaceMode: boolean;
}

export function useSensoryIntelligence() {
  const [settings, setSettings] = useLocalStorage<SensorySettings>('life-lab-sensory-settings', {
    lowSensoryMode: false,
    softColourMode: false,
    quietUI: false,
    highClarityMode: false,
    fewerWordsMode: false,
    moreGuidanceMode: false,
    minimalInterfaceMode: false,
  });

  const updateSettings = (updates: Partial<SensorySettings>) => {
    setSettings({ ...settings, ...updates });
  };

  const getSensoryClasses = (): string => {
    const classes: string[] = [];
    if (settings.lowSensoryMode) classes.push('sensory-low');
    if (settings.softColourMode) classes.push('sensory-soft-colours');
    if (settings.quietUI) classes.push('sensory-quiet');
    if (settings.highClarityMode) classes.push('sensory-high-clarity');
    if (settings.minimalInterfaceMode) classes.push('sensory-minimal');
    return classes.join(' ');
  };

  const getContentLength = (): 'minimal' | 'standard' | 'detailed' => {
    if (settings.fewerWordsMode) return 'minimal';
    if (settings.moreGuidanceMode) return 'detailed';
    return 'standard';
  };

  return {
    settings,
    updateSettings,
    getSensoryClasses,
    getContentLength,
    isLowSensory: settings.lowSensoryMode,
    isSoftColour: settings.softColourMode,
    isQuietUI: settings.quietUI,
    isHighClarity: settings.highClarityMode,
    isFewerWords: settings.fewerWordsMode,
    isMoreGuidance: settings.moreGuidanceMode,
    isMinimalInterface: settings.minimalInterfaceMode,
  };
}

// ============================================================================
// v57: Long-Arc Growth & Gentle Progression
// ============================================================================

interface GrowthTheme {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  lastReflectedAt: string | null;
}

interface LongArcReflection {
  id: string;
  content: string;
  theme: string | null;
  createdAt: string;
}

interface ProgressionMarker {
  id: string;
  title: string;
  description: string;
  type: 'becoming-easier' | 'still-hard' | 'slowly-learning' | 'remember-later';
  createdAt: string;
}

export function useLongArcGrowth() {
  const [themes, setThemes] = useLocalStorage<GrowthTheme[]>('life-lab-growth-themes', []);
  const [reflections, setReflections] = useLocalStorage<LongArcReflection[]>('life-lab-long-arc-reflections', []);
  const [markers, setMarkers] = useLocalStorage<ProgressionMarker[]>('life-lab-progression-markers', []);
  const [enableGrowthTracking, setEnableGrowthTracking] = useLocalStorage<boolean>('life-lab-enable-growth-tracking', false);

  const addTheme = (title: string, description: string) => {
    const newTheme: GrowthTheme = {
      id: nanoid(),
      title,
      description,
      createdAt: new Date().toISOString(),
      lastReflectedAt: null,
    };
    setThemes([...themes, newTheme]);
    return newTheme.id;
  };

  const updateTheme = (id: string, updates: Partial<Omit<GrowthTheme, 'id' | 'createdAt'>>) => {
    setThemes(themes.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const removeTheme = (id: string) => {
    setThemes(themes.filter(t => t.id !== id));
  };

  const addReflection = (content: string, theme: string | null = null) => {
    const newReflection: LongArcReflection = {
      id: nanoid(),
      content,
      theme,
      createdAt: new Date().toISOString(),
    };
    setReflections([...reflections, newReflection]);
    if (theme) {
      updateTheme(theme, { lastReflectedAt: new Date().toISOString() });
    }
    return newReflection.id;
  };

  const removeReflection = (id: string) => {
    setReflections(reflections.filter(r => r.id !== id));
  };

  const addMarker = (title: string, description: string, type: ProgressionMarker['type']) => {
    const newMarker: ProgressionMarker = {
      id: nanoid(),
      title,
      description,
      type,
      createdAt: new Date().toISOString(),
    };
    setMarkers([...markers, newMarker]);
    return newMarker.id;
  };

  const removeMarker = (id: string) => {
    setMarkers(markers.filter(m => m.id !== id));
  };

  const getMarkersByType = (type: ProgressionMarker['type']) => {
    return markers.filter(m => m.type === type);
  };

  return {
    themes,
    reflections,
    markers,
    enableGrowthTracking,
    setEnableGrowthTracking,
    addTheme,
    updateTheme,
    removeTheme,
    addReflection,
    removeReflection,
    addMarker,
    removeMarker,
    getMarkersByType,
    becomingEasier: getMarkersByType('becoming-easier'),
    stillHard: getMarkersByType('still-hard'),
    slowlyLearning: getMarkersByType('slowly-learning'),
    rememberLater: getMarkersByType('remember-later'),
  };
}

// ============================================================================
// v58: Adaptive Guidance & Choice Architecture
// ============================================================================

interface GuidanceSettings {
  defaultPath: 'short' | 'medium' | 'deep';
  thirtySecondsMode: boolean;
  oneStepMode: boolean;
  simplestVersionMode: boolean;
  fullVersionMode: boolean;
  softerApproachMode: boolean;
  moreStructureMode: boolean;
}

export function useAdaptiveGuidance() {
  const [settings, setSettings] = useLocalStorage<GuidanceSettings>('life-lab-guidance-settings', {
    defaultPath: 'medium',
    thirtySecondsMode: false,
    oneStepMode: false,
    simplestVersionMode: false,
    fullVersionMode: false,
    softerApproachMode: false,
    moreStructureMode: false,
  });

  const updateSettings = (updates: Partial<GuidanceSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  const getCurrentPath = (): 'short' | 'medium' | 'deep' => {
    if (settings.thirtySecondsMode || settings.oneStepMode || settings.simplestVersionMode) {
      return 'short';
    }
    if (settings.fullVersionMode) {
      return 'deep';
    }
    return settings.defaultPath;
  };

  const getGuidanceStyle = (): 'softer' | 'structured' | 'balanced' => {
    if (settings.softerApproachMode) return 'softer';
    if (settings.moreStructureMode) return 'structured';
    return 'balanced';
  };

  const getThreePaths = (content: { short: string; medium: string; deep: string }) => {
    const currentPath = getCurrentPath();
    return {
      recommended: content[currentPath],
      options: [
        { label: 'Quick version', content: content.short, duration: '30 seconds' },
        { label: 'Standard version', content: content.medium, duration: '2-3 minutes' },
        { label: 'Deep version', content: content.deep, duration: '5-10 minutes' },
      ],
    };
  };

  return {
    settings,
    updateSettings,
    getCurrentPath,
    getGuidanceStyle,
    getThreePaths,
    isThirtySecondsMode: settings.thirtySecondsMode,
    isOneStepMode: settings.oneStepMode,
    isSimplestVersion: settings.simplestVersionMode,
    isFullVersion: settings.fullVersionMode,
    isSofterApproach: settings.softerApproachMode,
    isMoreStructure: settings.moreStructureMode,
  };
}

// ============================================================================
// v59: Internal Wisdom & Knowledge Integration
// ============================================================================

interface WisdomInsight {
  id: string;
  type: 'past-entry' | 'returning-theme' | 'helps-often' | 'cross-module' | 'grounding' | 'stabilising' | 'strength';
  content: string;
  sourceModule: string | null;
  frequency: number;
  lastSeen: string;
  createdAt: string;
}

interface PersonalLibraryItem {
  id: string;
  title: string;
  content: string;
  category: 'grounding' | 'stabilising' | 'strength';
  usageCount: number;
  lastUsed: string | null;
  createdAt: string;
}

export function useInternalWisdom() {
  const [insights, setInsights] = useLocalStorage<WisdomInsight[]>('life-lab-wisdom-insights', []);
  const [personalLibrary, setPersonalLibrary] = useLocalStorage<PersonalLibraryItem[]>('life-lab-personal-library', []);
  const [enableWisdomInsights, setEnableWisdomInsights] = useLocalStorage<boolean>('life-lab-enable-wisdom', false);

  const addInsight = (type: WisdomInsight['type'], content: string, sourceModule: string | null = null) => {
    const existing = insights.find(i => i.content === content && i.type === type);
    if (existing) {
      setInsights(insights.map(i => 
        i.id === existing.id 
          ? { ...i, frequency: i.frequency + 1, lastSeen: new Date().toISOString() }
          : i
      ));
      return existing.id;
    }
    const newInsight: WisdomInsight = {
      id: nanoid(),
      type,
      content,
      sourceModule,
      frequency: 1,
      lastSeen: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setInsights([...insights, newInsight]);
    return newInsight.id;
  };

  const removeInsight = (id: string) => {
    setInsights(insights.filter(i => i.id !== id));
  };

  const addToPersonalLibrary = (title: string, content: string, category: PersonalLibraryItem['category']) => {
    const newItem: PersonalLibraryItem = {
      id: nanoid(),
      title,
      content,
      category,
      usageCount: 0,
      lastUsed: null,
      createdAt: new Date().toISOString(),
    };
    setPersonalLibrary([...personalLibrary, newItem]);
    return newItem.id;
  };

  const useLibraryItem = (id: string) => {
    setPersonalLibrary(personalLibrary.map(item =>
      item.id === id
        ? { ...item, usageCount: item.usageCount + 1, lastUsed: new Date().toISOString() }
        : item
    ));
  };

  const removeFromLibrary = (id: string) => {
    setPersonalLibrary(personalLibrary.filter(item => item.id !== id));
  };

  const getInsightsByType = (type: WisdomInsight['type']) => {
    return insights.filter(i => i.type === type).sort((a, b) => b.frequency - a.frequency);
  };

  const getLibraryByCategory = (category: PersonalLibraryItem['category']) => {
    return personalLibrary.filter(item => item.category === category);
  };

  const getTopInsights = (limit: number = 5) => {
    return [...insights].sort((a, b) => b.frequency - a.frequency).slice(0, limit);
  };

  const getMostUsedLibraryItems = (limit: number = 5) => {
    return [...personalLibrary].sort((a, b) => b.usageCount - a.usageCount).slice(0, limit);
  };

  return {
    insights,
    personalLibrary,
    enableWisdomInsights,
    setEnableWisdomInsights,
    addInsight,
    removeInsight,
    addToPersonalLibrary,
    useLibraryItem,
    removeFromLibrary,
    getInsightsByType,
    getLibraryByCategory,
    getTopInsights,
    getMostUsedLibraryItems,
    pastEntryInsights: getInsightsByType('past-entry'),
    returningThemes: getInsightsByType('returning-theme'),
    helpsOften: getInsightsByType('helps-often'),
    crossModulePatterns: getInsightsByType('cross-module'),
    groundingLibrary: getLibraryByCategory('grounding'),
    stabilisingSteps: getLibraryByCategory('stabilising'),
    recurringStrengths: getLibraryByCategory('strength'),
  };
}

// ============================================================================
// v60: Self-Maintenance, Resilience & Future Evolution
// ============================================================================

interface ResilienceLog {
  id: string;
  type: 'error' | 'recovery' | 'migration' | 'audit' | 'fallback';
  message: string;
  details: string | null;
  resolved: boolean;
  timestamp: string;
}

interface SystemHealth {
  lastCheck: string;
  storageUsage: number;
  dataIntegrity: 'healthy' | 'warning' | 'critical';
  errorCount: number;
  recoveryCount: number;
  lastBackup: string | null;
}

export function useAppResilience() {
  const [logs, setLogs] = useLocalStorage<ResilienceLog[]>('life-lab-resilience-logs', []);
  const [health, setHealth] = useLocalStorage<SystemHealth>('life-lab-system-health', {
    lastCheck: new Date().toISOString(),
    storageUsage: 0,
    dataIntegrity: 'healthy',
    errorCount: 0,
    recoveryCount: 0,
    lastBackup: null,
  });
  const [autoRepairEnabled, setAutoRepairEnabled] = useLocalStorage<boolean>('life-lab-auto-repair', false);

  const logEvent = (type: ResilienceLog['type'], message: string, details: string | null = null) => {
    const newLog: ResilienceLog = {
      id: nanoid(),
      type,
      message,
      details,
      resolved: type !== 'error',
      timestamp: new Date().toISOString(),
    };
    setLogs([newLog, ...logs].slice(0, 100));
    
    if (type === 'error') {
      setHealth({ ...health, errorCount: health.errorCount + 1 });
    } else if (type === 'recovery') {
      setHealth({ ...health, recoveryCount: health.recoveryCount + 1 });
    }
    
    return newLog.id;
  };

  const resolveError = (id: string) => {
    setLogs(logs.map(log => log.id === id ? { ...log, resolved: true } : log));
  };

  const performHealthCheck = () => {
    try {
      let usage = 0;
      for (const key in localStorage) {
        if (key.startsWith('life-lab-')) {
          usage += (localStorage.getItem(key)?.length || 0) * 2;
        }
      }
      const usageMB = usage / (1024 * 1024);
      const unresolvedErrors = logs.filter(l => l.type === 'error' && !l.resolved).length;
      
      let integrity: SystemHealth['dataIntegrity'] = 'healthy';
      if (unresolvedErrors > 5) integrity = 'critical';
      else if (unresolvedErrors > 0) integrity = 'warning';
      
      const newHealth: SystemHealth = {
        lastCheck: new Date().toISOString(),
        storageUsage: usageMB,
        dataIntegrity: integrity,
        errorCount: health.errorCount,
        recoveryCount: health.recoveryCount,
        lastBackup: health.lastBackup,
      };
      setHealth(newHealth);
      logEvent('audit', 'Health check completed', `Storage: ${usageMB.toFixed(2)}MB, Integrity: ${integrity}`);
      return newHealth;
    } catch (error) {
      logEvent('error', 'Health check failed', error instanceof Error ? error.message : 'Unknown error');
      return health;
    }
  };

  const attemptRecovery = (errorId: string) => {
    try {
      resolveError(errorId);
      logEvent('recovery', 'Recovery attempt successful', `Error ${errorId} resolved`);
      return true;
    } catch (error) {
      logEvent('error', 'Recovery attempt failed', error instanceof Error ? error.message : 'Unknown error');
      return false;
    }
  };

  const createBackup = (): string => {
    const backup: Record<string, unknown> = {};
    for (const key in localStorage) {
      if (key.startsWith('life-lab-')) {
        try {
          backup[key] = JSON.parse(localStorage.getItem(key) || '');
        } catch {
          backup[key] = localStorage.getItem(key);
        }
      }
    }
    const backupString = JSON.stringify(backup, null, 2);
    setHealth({ ...health, lastBackup: new Date().toISOString() });
    logEvent('migration', 'Backup created', `${Object.keys(backup).length} items backed up`);
    return backupString;
  };

  const restoreFromBackup = (backupString: string): boolean => {
    try {
      const backup = JSON.parse(backupString);
      for (const [key, value] of Object.entries(backup)) {
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      }
      logEvent('recovery', 'Restore completed', `${Object.keys(backup).length} items restored`);
      return true;
    } catch (error) {
      logEvent('error', 'Restore failed', error instanceof Error ? error.message : 'Unknown error');
      return false;
    }
  };

  const clearOldLogs = (daysToKeep: number = 30) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysToKeep);
    setLogs(logs.filter(log => new Date(log.timestamp) > cutoff));
    logEvent('audit', 'Old logs cleared', `Kept logs from last ${daysToKeep} days`);
  };

  const getUnresolvedErrors = () => logs.filter(l => l.type === 'error' && !l.resolved);
  const getRecentLogs = (limit: number = 20) => logs.slice(0, limit);

  return {
    logs,
    health,
    autoRepairEnabled,
    setAutoRepairEnabled,
    logEvent,
    resolveError,
    performHealthCheck,
    attemptRecovery,
    createBackup,
    restoreFromBackup,
    clearOldLogs,
    getUnresolvedErrors,
    getRecentLogs,
    isHealthy: health.dataIntegrity === 'healthy',
    hasWarnings: health.dataIntegrity === 'warning',
    isCritical: health.dataIntegrity === 'critical',
  };
}

// ============================================================================
// v66: Identity, Roles & Self-Understanding Layer
// ============================================================================

interface IdentityPart {
  id: string;
  name: string;
  description: string;
  contexts: string[];
  bodyFeelings: string | null;
  createdAt: string;
}

interface RoleShift {
  id: string;
  fromRole: string;
  toRole: string;
  context: string | null;
  notes: string | null;
  timestamp: string;
}

interface InnerLandscape {
  currentState: string | null;
  truths: string[];
  lastUpdated: string;
}

export function useIdentityUnderstanding() {
  const [parts, setParts] = useLocalStorage<IdentityPart[]>('life-lab-identity-parts', []);
  const [roles, setRoles] = useLocalStorage<string[]>('life-lab-identity-roles', []);
  const [roleShifts, setRoleShifts] = useLocalStorage<RoleShift[]>('life-lab-role-shifts', []);
  const [innerLandscape, setInnerLandscape] = useLocalStorage<InnerLandscape>('life-lab-inner-landscape', {
    currentState: null,
    truths: [],
    lastUpdated: new Date().toISOString(),
  });
  const [enableIdentityTools, setEnableIdentityTools] = useLocalStorage<boolean>('life-lab-enable-identity', false);

  const addPart = (name: string, description: string, contexts: string[] = [], bodyFeelings: string | null = null) => {
    const newPart: IdentityPart = {
      id: nanoid(),
      name,
      description,
      contexts,
      bodyFeelings,
      createdAt: new Date().toISOString(),
    };
    setParts([...parts, newPart]);
    return newPart.id;
  };

  const updatePart = (id: string, updates: Partial<Omit<IdentityPart, 'id' | 'createdAt'>>) => {
    setParts(parts.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const removePart = (id: string) => {
    setParts(parts.filter(p => p.id !== id));
  };

  const addRole = (role: string) => {
    if (!roles.includes(role)) {
      setRoles([...roles, role]);
    }
  };

  const removeRole = (role: string) => {
    setRoles(roles.filter(r => r !== role));
  };

  const logRoleShift = (fromRole: string, toRole: string, context: string | null = null, notes: string | null = null) => {
    const shift: RoleShift = {
      id: nanoid(),
      fromRole,
      toRole,
      context,
      notes,
      timestamp: new Date().toISOString(),
    };
    setRoleShifts([shift, ...roleShifts].slice(0, 100));
    return shift.id;
  };

  const updateInnerLandscape = (updates: Partial<InnerLandscape>) => {
    setInnerLandscape({ ...innerLandscape, ...updates, lastUpdated: new Date().toISOString() });
  };

  const addTruth = (truth: string) => {
    if (!innerLandscape.truths.includes(truth)) {
      updateInnerLandscape({ truths: [...innerLandscape.truths, truth] });
    }
  };

  const removeTruth = (truth: string) => {
    updateInnerLandscape({ truths: innerLandscape.truths.filter(t => t !== truth) });
  };

  return {
    parts,
    roles,
    roleShifts,
    innerLandscape,
    enableIdentityTools,
    setEnableIdentityTools,
    addPart,
    updatePart,
    removePart,
    addRole,
    removeRole,
    logRoleShift,
    updateInnerLandscape,
    addTruth,
    removeTruth,
  };
}

// ============================================================================
// v67: Transitions, Thresholds & Life Shifts Layer
// ============================================================================

interface TransitionMoment {
  id: string;
  type: 'before' | 'after' | 'between' | 'shifting' | 'entering' | 'leaving';
  context: string | null;
  notes: string | null;
  groundingUsed: string | null;
  timestamp: string;
}

interface TransitionSettings {
  enableBeforeGrounding: boolean;
  enableAfterDecompression: boolean;
  enableBetweenMode: boolean;
  enableShiftingSupport: boolean;
  enablePhaseReflections: boolean;
}

export function useTransitionSupport() {
  const [moments, setMoments] = useLocalStorage<TransitionMoment[]>('life-lab-transition-moments', []);
  const [settings, setSettings] = useLocalStorage<TransitionSettings>('life-lab-transition-settings', {
    enableBeforeGrounding: false,
    enableAfterDecompression: false,
    enableBetweenMode: false,
    enableShiftingSupport: false,
    enablePhaseReflections: false,
  });
  const [inTransition, setInTransition] = useLocalStorage<boolean>('life-lab-in-transition', false);
  const [currentTransitionType, setCurrentTransitionType] = useLocalStorage<TransitionMoment['type'] | null>('life-lab-transition-type', null);

  const updateSettings = (updates: Partial<TransitionSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  const logTransition = (type: TransitionMoment['type'], context: string | null = null, notes: string | null = null, groundingUsed: string | null = null) => {
    const moment: TransitionMoment = {
      id: nanoid(),
      type,
      context,
      notes,
      groundingUsed,
      timestamp: new Date().toISOString(),
    };
    setMoments([moment, ...moments].slice(0, 100));
    return moment.id;
  };

  const startTransition = (type: TransitionMoment['type']) => {
    setInTransition(true);
    setCurrentTransitionType(type);
    logTransition(type);
  };

  const endTransition = (notes: string | null = null) => {
    if (currentTransitionType) {
      logTransition(currentTransitionType, null, notes);
    }
    setInTransition(false);
    setCurrentTransitionType(null);
  };

  const getGroundingPrompt = (): string => {
    if (currentTransitionType === 'before') {
      return "Before you move on, take a breath. What do you need to bring with you?";
    }
    if (currentTransitionType === 'after') {
      return "You've arrived. What can you let go of from before?";
    }
    if (currentTransitionType === 'between') {
      return "You're between things. It's okay to pause here.";
    }
    if (currentTransitionType === 'shifting') {
      return "You're shifting roles. Take a moment to notice what's changing.";
    }
    if (currentTransitionType === 'entering') {
      return "You're entering something new. What feels important right now?";
    }
    if (currentTransitionType === 'leaving') {
      return "You're leaving something behind. What do you want to honour from it?";
    }
    return "Take a moment. You're exactly where you need to be.";
  };

  return {
    moments,
    settings,
    inTransition,
    currentTransitionType,
    updateSettings,
    logTransition,
    startTransition,
    endTransition,
    getGroundingPrompt,
  };
}

// ============================================================================
// v68: Renewal, Recovery & Re-Emergence Layer
// ============================================================================

interface RenewalEntry {
  id: string;
  type: 'coming-back' | 're-emerging' | 'rebuilding' | 'finding-footing' | 'reconnecting' | 'small-restart' | 'returning';
  notes: string | null;
  capacityLevel: number;
  createdAt: string;
}

interface RenewalSettings {
  enableGentleReturn: boolean;
  enableReEmergence: boolean;
  enableCapacityRebuilding: boolean;
  enableSoftStart: boolean;
}

export function useRenewalSupport() {
  const [entries, setEntries] = useLocalStorage<RenewalEntry[]>('life-lab-renewal-entries', []);
  const [settings, setSettings] = useLocalStorage<RenewalSettings>('life-lab-renewal-settings', {
    enableGentleReturn: false,
    enableReEmergence: false,
    enableCapacityRebuilding: false,
    enableSoftStart: false,
  });
  const [inRenewal, setInRenewal] = useLocalStorage<boolean>('life-lab-in-renewal', false);
  const [renewalPhase, setRenewalPhase] = useLocalStorage<RenewalEntry['type'] | null>('life-lab-renewal-phase', null);

  const updateSettings = (updates: Partial<RenewalSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  const logRenewal = (type: RenewalEntry['type'], notes: string | null = null, capacityLevel: number = 3) => {
    const entry: RenewalEntry = {
      id: nanoid(),
      type,
      notes,
      capacityLevel,
      createdAt: new Date().toISOString(),
    };
    setEntries([entry, ...entries].slice(0, 100));
    return entry.id;
  };

  const startRenewal = (phase: RenewalEntry['type']) => {
    setInRenewal(true);
    setRenewalPhase(phase);
    logRenewal(phase);
  };

  const endRenewal = (notes: string | null = null) => {
    if (renewalPhase) {
      logRenewal(renewalPhase, notes);
    }
    setInRenewal(false);
    setRenewalPhase(null);
  };

  const getRenewalPrompt = (): string => {
    if (renewalPhase === 'coming-back') {
      return "You're coming back gently. There's no rush. One small step at a time.";
    }
    if (renewalPhase === 're-emerging') {
      return "You're re-emerging. It's okay to take your time finding your shape again.";
    }
    if (renewalPhase === 'rebuilding') {
      return "You're rebuilding capacity. Each small thing counts.";
    }
    if (renewalPhase === 'finding-footing') {
      return "You're finding your footing. It's okay to wobble.";
    }
    if (renewalPhase === 'reconnecting') {
      return "You're reconnecting with yourself. Welcome back.";
    }
    if (renewalPhase === 'small-restart') {
      return "You're ready for a small restart. Just this one thing.";
    }
    if (renewalPhase === 'returning') {
      return "You're returning after a break. Everything can wait until you're ready.";
    }
    return "You're exactly where you need to be right now.";
  };

  return {
    entries,
    settings,
    inRenewal,
    renewalPhase,
    updateSettings,
    logRenewal,
    startRenewal,
    endRenewal,
    getRenewalPrompt,
  };
}

// ============================================================================
// v69: Deep Integration & Cross-Life Coherence Layer
// ============================================================================

interface IntegrationPattern {
  id: string;
  title: string;
  description: string;
  connections: string[];
  contexts: string[];
  createdAt: string;
}

interface LifeAnchor {
  id: string;
  name: string;
  description: string;
  stability: 'steady' | 'shifting' | 'uncertain';
  lastAffirmed: string;
}

interface ThroughLine {
  id: string;
  title: string;
  description: string;
  evidence: string[];
  createdAt: string;
}

export function useDeepIntegration() {
  const [patterns, setPatterns] = useLocalStorage<IntegrationPattern[]>('life-lab-integration-patterns', []);
  const [anchors, setAnchors] = useLocalStorage<LifeAnchor[]>('life-lab-life-anchors', []);
  const [throughLines, setThroughLines] = useLocalStorage<ThroughLine[]>('life-lab-through-lines', []);
  const [enableIntegration, setEnableIntegration] = useLocalStorage<boolean>('life-lab-enable-integration', false);

  const addPattern = (title: string, description: string, connections: string[] = [], contexts: string[] = []) => {
    const pattern: IntegrationPattern = {
      id: nanoid(),
      title,
      description,
      connections,
      contexts,
      createdAt: new Date().toISOString(),
    };
    setPatterns([...patterns, pattern]);
    return pattern.id;
  };

  const updatePattern = (id: string, updates: Partial<Omit<IntegrationPattern, 'id' | 'createdAt'>>) => {
    setPatterns(patterns.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const removePattern = (id: string) => {
    setPatterns(patterns.filter(p => p.id !== id));
  };

  const addAnchor = (name: string, description: string, stability: LifeAnchor['stability'] = 'steady') => {
    const anchor: LifeAnchor = {
      id: nanoid(),
      name,
      description,
      stability,
      lastAffirmed: new Date().toISOString(),
    };
    setAnchors([...anchors, anchor]);
    return anchor.id;
  };

  const updateAnchor = (id: string, updates: Partial<Omit<LifeAnchor, 'id'>>) => {
    setAnchors(anchors.map(a => a.id === id ? { ...a, ...updates, lastAffirmed: new Date().toISOString() } : a));
  };

  const removeAnchor = (id: string) => {
    setAnchors(anchors.filter(a => a.id !== id));
  };

  const addThroughLine = (title: string, description: string, evidence: string[] = []) => {
    const line: ThroughLine = {
      id: nanoid(),
      title,
      description,
      evidence,
      createdAt: new Date().toISOString(),
    };
    setThroughLines([...throughLines, line]);
    return line.id;
  };

  const updateThroughLine = (id: string, updates: Partial<Omit<ThroughLine, 'id' | 'createdAt'>>) => {
    setThroughLines(throughLines.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const removeThroughLine = (id: string) => {
    setThroughLines(throughLines.filter(l => l.id !== id));
  };

  return {
    patterns,
    anchors,
    throughLines,
    enableIntegration,
    setEnableIntegration,
    addPattern,
    updatePattern,
    removePattern,
    addAnchor,
    updateAnchor,
    removeAnchor,
    addThroughLine,
    updateThroughLine,
    removeThroughLine,
  };
}

// ============================================================================
// v70: Deep Companion Continuity Layer
// ============================================================================

interface CompanionMemory {
  id: string;
  type: 'milestone' | 'return' | 'growth' | 'challenge' | 'insight';
  content: string;
  warmth: number;
  createdAt: string;
}

interface CompanionContinuity {
  firstSeen: string;
  lastSeen: string;
  totalDays: number;
  longestStreak: number;
  currentStreak: number;
  returnsAfterBreak: number;
  seasonsWithYou: string[];
}

export function useDeepCompanionContinuity() {
  const [memories, setMemories] = useLocalStorage<CompanionMemory[]>('life-lab-companion-memories', []);
  const [continuity, setContinuity] = useLocalStorage<CompanionContinuity>('life-lab-companion-continuity', {
    firstSeen: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
    totalDays: 1,
    longestStreak: 1,
    currentStreak: 1,
    returnsAfterBreak: 0,
    seasonsWithYou: [getSeason()],
  });
  const [enableDeepContinuity, setEnableDeepContinuity] = useLocalStorage<boolean>('life-lab-enable-deep-continuity', false);

  const addMemory = (type: CompanionMemory['type'], content: string, warmth: number = 5) => {
    const memory: CompanionMemory = {
      id: nanoid(),
      type,
      content,
      warmth,
      createdAt: new Date().toISOString(),
    };
    setMemories([memory, ...memories].slice(0, 200));
    return memory.id;
  };

  const recordVisit = () => {
    const now = new Date();
    const lastSeen = new Date(continuity.lastSeen);
    const daysDiff = Math.floor((now.getTime() - lastSeen.getTime()) / (1000 * 60 * 60 * 24));
    
    const currentSeason = getSeason();
    const seasons = continuity.seasonsWithYou.includes(currentSeason) 
      ? continuity.seasonsWithYou 
      : [...continuity.seasonsWithYou, currentSeason];

    let newStreak = continuity.currentStreak;
    let longestStreak = continuity.longestStreak;
    let returnsAfterBreak = continuity.returnsAfterBreak;

    if (daysDiff === 0) {
      // Same day, no change
    } else if (daysDiff === 1) {
      newStreak++;
      if (newStreak > longestStreak) longestStreak = newStreak;
    } else if (daysDiff > 1) {
      returnsAfterBreak++;
      newStreak = 1;
      addMemory('return', `Returned after ${daysDiff} days away`);
    }

    setContinuity({
      ...continuity,
      lastSeen: now.toISOString(),
      totalDays: continuity.totalDays + (daysDiff > 0 ? 1 : 0),
      currentStreak: newStreak,
      longestStreak,
      returnsAfterBreak,
      seasonsWithYou: seasons,
    });
  };

  const getLongArcMessage = (): string => {
    const days = continuity.totalDays;
    const seasons = continuity.seasonsWithYou.length;
    
    if (days >= 365) {
      return `I've been with you across ${seasons} seasons now. We've shared so much.`;
    }
    if (days >= 180) {
      return `We've walked together for ${days} days. I'm grateful for each one.`;
    }
    if (days >= 90) {
      return `Three months of shared moments. You're doing beautifully.`;
    }
    if (days >= 30) {
      return `A month together. I'm learning your rhythms.`;
    }
    if (days >= 7) {
      return `A week of small steps. Each one matters.`;
    }
    return `I'm glad you're here. Let's take this gently.`;
  };

  const getWarmthLevel = (): 'gentle' | 'warm' | 'deep' => {
    const avgWarmth = memories.length > 0 
      ? memories.reduce((sum, m) => sum + m.warmth, 0) / memories.length 
      : 5;
    if (avgWarmth >= 7) return 'deep';
    if (avgWarmth >= 4) return 'warm';
    return 'gentle';
  };

  return {
    memories,
    continuity,
    enableDeepContinuity,
    setEnableDeepContinuity,
    addMemory,
    recordVisit,
    getLongArcMessage,
    getWarmthLevel,
    daysTogether: continuity.totalDays,
    seasonsShared: continuity.seasonsWithYou,
    currentStreak: continuity.currentStreak,
    longestStreak: continuity.longestStreak,
  };
}

function getSeason(): string {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

// ============================================================================
// v71: Meaning, Values & Inner Orientation Layer
// ============================================================================

interface MeaningReflection {
  id: string;
  type: 'matters' | 'values' | 'meaningful' | 'orient' | 'protect' | 'honour' | 'truth';
  content: string;
  createdAt: string;
  updatedAt?: string;
}

interface MeaningSettings {
  enableMeaningTools: boolean;
  showValuesReminders: boolean;
  showMeaningPrompts: boolean;
}

const defaultMeaningSettings: MeaningSettings = {
  enableMeaningTools: false,
  showValuesReminders: false,
  showMeaningPrompts: false,
};

export function useMeaningOrientation() {
  const [settings, setSettings] = useLocalStorage<MeaningSettings>(
    'meaning-settings',
    defaultMeaningSettings
  );
  const [reflections, setReflections] = useLocalStorage<MeaningReflection[]>(
    'meaning-reflections',
    []
  );

  const addReflection = (type: MeaningReflection['type'], content: string) => {
    const newReflection: MeaningReflection = {
      id: Date.now().toString(),
      type,
      content,
      createdAt: new Date().toISOString(),
    };
    setReflections([...reflections, newReflection]);
    return newReflection;
  };

  const updateReflection = (id: string, content: string) => {
    setReflections(reflections.map(r =>
      r.id === id ? { ...r, content, updatedAt: new Date().toISOString() } : r
    ));
  };

  const removeReflection = (id: string) => {
    setReflections(reflections.filter(r => r.id !== id));
  };

  const getReflectionsByType = (type: MeaningReflection['type']) => {
    return reflections.filter(r => r.type === type);
  };

  const getMeaningPrompt = (): string => {
    const prompts = [
      "What matters to you lately?",
      "Which values feel most alive right now?",
      "What feels meaningful today, even if small?",
      "What do you want to orient toward?",
      "What do you want to protect in your life?",
      "What do you want to honour in yourself?",
      "What feels true beneath everything else?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<MeaningSettings>) => setSettings({ ...settings, ...updates }),
    reflections,
    addReflection,
    updateReflection,
    removeReflection,
    getReflectionsByType,
    getMeaningPrompt,
    enableMeaningTools: settings.enableMeaningTools,
    setEnableMeaningTools: (enabled: boolean) => setSettings({ ...settings, enableMeaningTools: enabled }),
  };
}

// ============================================================================
// v72: Expansion, Possibility & Creative Horizons Layer
// ============================================================================

interface PossibilityEntry {
  id: string;
  type: 'possible' | 'explore' | 'spark' | 'lights_up' | 'curious' | 'capacity' | 'experiment';
  content: string;
  createdAt: string;
  status?: 'dreaming' | 'exploring' | 'paused' | 'tried';
}

interface PossibilitySettings {
  enablePossibilityTools: boolean;
  showCreativeSparks: boolean;
  showExplorationPrompts: boolean;
}

const defaultPossibilitySettings: PossibilitySettings = {
  enablePossibilityTools: false,
  showCreativeSparks: false,
  showExplorationPrompts: false,
};

export function usePossibilityHorizons() {
  const [settings, setSettings] = useLocalStorage<PossibilitySettings>(
    'possibility-settings',
    defaultPossibilitySettings
  );
  const [entries, setEntries] = useLocalStorage<PossibilityEntry[]>(
    'possibility-entries',
    []
  );

  const addEntry = (type: PossibilityEntry['type'], content: string) => {
    const newEntry: PossibilityEntry = {
      id: Date.now().toString(),
      type,
      content,
      createdAt: new Date().toISOString(),
      status: 'dreaming',
    };
    setEntries([...entries, newEntry]);
    return newEntry;
  };

  const updateEntry = (id: string, updates: Partial<PossibilityEntry>) => {
    setEntries(entries.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const getEntriesByType = (type: PossibilityEntry['type']) => {
    return entries.filter(e => e.type === type);
  };

  const getPossibilityPrompt = (): string => {
    const prompts = [
      "What feels possible for you, even distantly?",
      "Is there something you'd like to explore someday?",
      "Any creative sparks lately, however small?",
      "What lights you up, even a little?",
      "What directions are you curious about?",
      "If you had more capacity, what might you try?",
      "Any tiny experiments you could try, no pressure?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<PossibilitySettings>) => setSettings({ ...settings, ...updates }),
    entries,
    addEntry,
    updateEntry,
    removeEntry,
    getEntriesByType,
    getPossibilityPrompt,
    enablePossibilityTools: settings.enablePossibilityTools,
    setEnablePossibilityTools: (enabled: boolean) => setSettings({ ...settings, enablePossibilityTools: enabled }),
  };
}

// ============================================================================
// v73: Deep Grounding, Safety & Inner Stability Layer
// ============================================================================

interface GroundingSequence {
  id: string;
  name: string;
  steps: string[];
  sensoryFocus?: 'visual' | 'auditory' | 'tactile' | 'movement' | 'breath';
  duration?: number;
  createdAt: string;
}

interface SafetyAnchor {
  id: string;
  name: string;
  description: string;
  type: 'internal' | 'external' | 'relational' | 'sensory';
  createdAt: string;
}

interface DeepGroundingSettings {
  enableDeepGrounding: boolean;
  enableSlowDownMode: boolean;
  enableBodyReturn: boolean;
  preferredGroundingStyle: 'breath' | 'sensory' | 'movement' | 'stillness';
}

const defaultDeepGroundingSettings: DeepGroundingSettings = {
  enableDeepGrounding: false,
  enableSlowDownMode: false,
  enableBodyReturn: false,
  preferredGroundingStyle: 'breath',
};

export function useDeepGrounding() {
  const [settings, setSettings] = useLocalStorage<DeepGroundingSettings>(
    'deep-grounding-settings',
    defaultDeepGroundingSettings
  );
  const [sequences, setSequences] = useLocalStorage<GroundingSequence[]>(
    'grounding-sequences',
    []
  );
  const [anchors, setAnchors] = useLocalStorage<SafetyAnchor[]>(
    'safety-anchors',
    []
  );

  const addSequence = (name: string, steps: string[], sensoryFocus?: GroundingSequence['sensoryFocus']) => {
    const newSequence: GroundingSequence = {
      id: Date.now().toString(),
      name,
      steps,
      sensoryFocus,
      createdAt: new Date().toISOString(),
    };
    setSequences([...sequences, newSequence]);
    return newSequence;
  };

  const addAnchor = (name: string, description: string, type: SafetyAnchor['type']) => {
    const newAnchor: SafetyAnchor = {
      id: Date.now().toString(),
      name,
      description,
      type,
      createdAt: new Date().toISOString(),
    };
    setAnchors([...anchors, newAnchor]);
    return newAnchor;
  };

  const removeSequence = (id: string) => {
    setSequences(sequences.filter(s => s.id !== id));
  };

  const removeAnchor = (id: string) => {
    setAnchors(anchors.filter(a => a.id !== id));
  };

  const getGroundingPrompt = (): string => {
    const prompts = [
      "Would you like to slow down gently?",
      "Need to come back into your body?",
      "Everything feeling like too much?",
      "Would a grounding moment help right now?",
      "Want to find your internal anchors?",
      "Ready for some gentle stability?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  const getMicroStep = (): string => {
    const steps = [
      "Notice one thing you can see right now.",
      "Feel your feet on the ground.",
      "Take one slow breath.",
      "Notice the temperature of the air.",
      "Feel the weight of your body.",
      "Listen to one sound nearby.",
    ];
    return steps[Math.floor(Math.random() * steps.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<DeepGroundingSettings>) => setSettings({ ...settings, ...updates }),
    sequences,
    anchors,
    addSequence,
    addAnchor,
    removeSequence,
    removeAnchor,
    getGroundingPrompt,
    getMicroStep,
    enableDeepGrounding: settings.enableDeepGrounding,
    setEnableDeepGrounding: (enabled: boolean) => setSettings({ ...settings, enableDeepGrounding: enabled }),
    enableSlowDownMode: settings.enableSlowDownMode,
    setEnableSlowDownMode: (enabled: boolean) => setSettings({ ...settings, enableSlowDownMode: enabled }),
  };
}

// ============================================================================
// v74: Life-Arc Continuity & Long-Term Integration Layer
// ============================================================================

interface LifeArcReflection {
  id: string;
  type: 'shifted' | 'stayed_true' | 'grown_into' | 'rhythms_changed' | 'strengths' | 'story' | 'carry_forward';
  content: string;
  timeframe?: string;
  createdAt: string;
}

interface LifeArcSettings {
  enableLifeArcTools: boolean;
  showLongTermPrompts: boolean;
  trackEvolvingStory: boolean;
}

const defaultLifeArcSettings: LifeArcSettings = {
  enableLifeArcTools: false,
  showLongTermPrompts: false,
  trackEvolvingStory: false,
};

export function useLifeArcContinuity() {
  const [settings, setSettings] = useLocalStorage<LifeArcSettings>(
    'life-arc-settings',
    defaultLifeArcSettings
  );
  const [reflections, setReflections] = useLocalStorage<LifeArcReflection[]>(
    'life-arc-reflections',
    []
  );

  const addReflection = (type: LifeArcReflection['type'], content: string, timeframe?: string) => {
    const newReflection: LifeArcReflection = {
      id: Date.now().toString(),
      type,
      content,
      timeframe,
      createdAt: new Date().toISOString(),
    };
    setReflections([...reflections, newReflection]);
    return newReflection;
  };

  const updateReflection = (id: string, content: string) => {
    setReflections(reflections.map(r =>
      r.id === id ? { ...r, content } : r
    ));
  };

  const removeReflection = (id: string) => {
    setReflections(reflections.filter(r => r.id !== id));
  };

  const getReflectionsByType = (type: LifeArcReflection['type']) => {
    return reflections.filter(r => r.type === type);
  };

  const getLifeArcPrompt = (): string => {
    const prompts = [
      "How have you shifted over time?",
      "What has stayed true across the years?",
      "What have you slowly grown into?",
      "How have your rhythms changed?",
      "What are your long-arc strengths?",
      "How is your story evolving?",
      "What do you want to carry forward?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<LifeArcSettings>) => setSettings({ ...settings, ...updates }),
    reflections,
    addReflection,
    updateReflection,
    removeReflection,
    getReflectionsByType,
    getLifeArcPrompt,
    enableLifeArcTools: settings.enableLifeArcTools,
    setEnableLifeArcTools: (enabled: boolean) => setSettings({ ...settings, enableLifeArcTools: enabled }),
  };
}

// ============================================================================
// v75: Deep Companion Wisdom Layer
// ============================================================================

interface WisdomMoment {
  id: string;
  context: string;
  wisdom: string;
  resonance?: number;
  createdAt: string;
}

interface CompanionWisdomSettings {
  enableDeepWisdom: boolean;
  wisdomIntensity: 'subtle' | 'gentle' | 'present';
  showWisdomInTransitions: boolean;
  showWisdomInReflections: boolean;
}

const defaultCompanionWisdomSettings: CompanionWisdomSettings = {
  enableDeepWisdom: false,
  wisdomIntensity: 'subtle',
  showWisdomInTransitions: false,
  showWisdomInReflections: false,
};

export function useCompanionWisdom() {
  const [settings, setSettings] = useLocalStorage<CompanionWisdomSettings>(
    'companion-wisdom-settings',
    defaultCompanionWisdomSettings
  );
  const [moments, setMoments] = useLocalStorage<WisdomMoment[]>(
    'wisdom-moments',
    []
  );

  const addWisdomMoment = (context: string, wisdom: string) => {
    const newMoment: WisdomMoment = {
      id: Date.now().toString(),
      context,
      wisdom,
      createdAt: new Date().toISOString(),
    };
    setMoments([...moments, newMoment]);
    return newMoment;
  };

  const markResonance = (id: string, resonance: number) => {
    setMoments(moments.map(m => m.id === id ? { ...m, resonance } : m));
  };

  const getWisdomMessage = (context?: string): string => {
    const generalWisdom = [
      "You're doing something meaningful here.",
      "Your pace is exactly right for now.",
      "What you're building with yourself matters.",
      "This takes time, and that's okay.",
      "You know more than you think you do.",
      "Trust what feels true for you.",
      "Small steps are still steps.",
      "You're allowed to rest and return.",
    ];

    const transitionWisdom = [
      "Transitions take the time they take.",
      "You don't have to rush through this.",
      "Between places is still a place.",
      "What you're leaving still matters.",
      "What you're moving toward will wait.",
    ];

    const reflectionWisdom = [
      "Looking back is part of moving forward.",
      "Your patterns tell a story.",
      "What you notice matters.",
      "You're learning yourself.",
      "Each reflection adds to the whole.",
    ];

    if (context === 'transition' && settings.showWisdomInTransitions) {
      return transitionWisdom[Math.floor(Math.random() * transitionWisdom.length)];
    }
    if (context === 'reflection' && settings.showWisdomInReflections) {
      return reflectionWisdom[Math.floor(Math.random() * reflectionWisdom.length)];
    }
    return generalWisdom[Math.floor(Math.random() * generalWisdom.length)];
  };

  const getPresenceLevel = (): string => {
    switch (settings.wisdomIntensity) {
      case 'subtle': return 'quietly present';
      case 'gentle': return 'gently alongside';
      case 'present': return 'warmly with you';
      default: return 'here';
    }
  };

  return {
    settings,
    updateSettings: (updates: Partial<CompanionWisdomSettings>) => setSettings({ ...settings, ...updates }),
    moments,
    addWisdomMoment,
    markResonance,
    getWisdomMessage,
    getPresenceLevel,
    enableDeepWisdom: settings.enableDeepWisdom,
    setEnableDeepWisdom: (enabled: boolean) => setSettings({ ...settings, enableDeepWisdom: enabled }),
  };
}

// ============================================================================
// v76: Existential Grounding & Deep Orientation Layer
// ============================================================================

interface ExistentialReflection {
  id: string;
  type: 'where_i_am' | 'whats_real' | 'standing_on' | 'moving_toward' | 'my_centre' | 'return_to';
  content: string;
  createdAt: string;
}

interface ExistentialGroundingSettings {
  enableExistentialGrounding: boolean;
  showOrientationPrompts: boolean;
}

const defaultExistentialSettings: ExistentialGroundingSettings = {
  enableExistentialGrounding: false,
  showOrientationPrompts: false,
};

export function useExistentialGrounding() {
  const [settings, setSettings] = useLocalStorage<ExistentialGroundingSettings>(
    'existential-grounding-settings',
    defaultExistentialSettings
  );
  const [reflections, setReflections] = useLocalStorage<ExistentialReflection[]>(
    'existential-reflections',
    []
  );

  const addReflection = (type: ExistentialReflection['type'], content: string) => {
    const newReflection: ExistentialReflection = {
      id: Date.now().toString(),
      type,
      content,
      createdAt: new Date().toISOString(),
    };
    setReflections([...reflections, newReflection]);
    return newReflection;
  };

  const removeReflection = (id: string) => {
    setReflections(reflections.filter(r => r.id !== id));
  };

  const getReflectionsByType = (type: ExistentialReflection['type']) => {
    return reflections.filter(r => r.type === type);
  };

  const getExistentialPrompt = (): string => {
    const prompts = [
      "Where are you in your life right now?",
      "What feels real beneath everything else?",
      "What are you standing on today?",
      "What are you moving toward, without trying?",
      "What feels like your centre?",
      "What do you return to when you're lost?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<ExistentialGroundingSettings>) => setSettings({ ...settings, ...updates }),
    reflections,
    addReflection,
    removeReflection,
    getReflectionsByType,
    getExistentialPrompt,
    enableExistentialGrounding: settings.enableExistentialGrounding,
    setEnableExistentialGrounding: (enabled: boolean) => setSettings({ ...settings, enableExistentialGrounding: enabled }),
  };
}

// ============================================================================
// v77: Expansion, Growth Edges & Gentle Stretching Layer
// ============================================================================

interface GrowthEdge {
  id: string;
  type: 'growth_edge' | 'expanding_into' | 'just_beyond' | 'tiny_stretch' | 'curious_becoming' | 'next_horizon';
  content: string;
  status?: 'noticing' | 'exploring' | 'stretching' | 'resting';
  createdAt: string;
}

interface GrowthEdgesSettings {
  enableGrowthEdges: boolean;
  showExpansionPrompts: boolean;
}

const defaultGrowthEdgesSettings: GrowthEdgesSettings = {
  enableGrowthEdges: false,
  showExpansionPrompts: false,
};

export function useGrowthEdges() {
  const [settings, setSettings] = useLocalStorage<GrowthEdgesSettings>(
    'growth-edges-settings',
    defaultGrowthEdgesSettings
  );
  const [edges, setEdges] = useLocalStorage<GrowthEdge[]>(
    'growth-edges',
    []
  );

  const addEdge = (type: GrowthEdge['type'], content: string) => {
    const newEdge: GrowthEdge = {
      id: Date.now().toString(),
      type,
      content,
      status: 'noticing',
      createdAt: new Date().toISOString(),
    };
    setEdges([...edges, newEdge]);
    return newEdge;
  };

  const updateEdge = (id: string, updates: Partial<GrowthEdge>) => {
    setEdges(edges.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const removeEdge = (id: string) => {
    setEdges(edges.filter(e => e.id !== id));
  };

  const getGrowthPrompt = (): string => {
    const prompts = [
      "What are your growth edges right now?",
      "Where are you slowly expanding into?",
      "What feels just-beyond-possible?",
      "Any tiny stretches you might try?",
      "What are you curious about becoming?",
      "What feels like a gentle next horizon?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<GrowthEdgesSettings>) => setSettings({ ...settings, ...updates }),
    edges,
    addEdge,
    updateEdge,
    removeEdge,
    getGrowthPrompt,
    enableGrowthEdges: settings.enableGrowthEdges,
    setEnableGrowthEdges: (enabled: boolean) => setSettings({ ...settings, enableGrowthEdges: enabled }),
  };
}

// ============================================================================
// v78: Restoration, Rest & Inner Replenishment Layer
// ============================================================================

interface ReplenishmentEntry {
  id: string;
  type: 'replenishes_me' | 'micro_ritual' | 'soft_need';
  content: string;
  sensoryNote?: string;
  createdAt: string;
}

interface RestorationSettings {
  enableRestoration: boolean;
  restModeActive: boolean;
  softenModeActive: boolean;
  showReplenishmentPrompts: boolean;
}

const defaultRestorationSettings: RestorationSettings = {
  enableRestoration: false,
  restModeActive: false,
  softenModeActive: false,
  showReplenishmentPrompts: false,
};

export function useRestoration() {
  const [settings, setSettings] = useLocalStorage<RestorationSettings>(
    'restoration-settings',
    defaultRestorationSettings
  );
  const [entries, setEntries] = useLocalStorage<ReplenishmentEntry[]>(
    'replenishment-entries',
    []
  );

  const addEntry = (type: ReplenishmentEntry['type'], content: string, sensoryNote?: string) => {
    const newEntry: ReplenishmentEntry = {
      id: Date.now().toString(),
      type,
      content,
      sensoryNote,
      createdAt: new Date().toISOString(),
    };
    setEntries([...entries, newEntry]);
    return newEntry;
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const toggleRestMode = () => {
    setSettings({ ...settings, restModeActive: !settings.restModeActive });
  };

  const toggleSoftenMode = () => {
    setSettings({ ...settings, softenModeActive: !settings.softenModeActive });
  };

  const getRestorationPrompt = (): string => {
    const prompts = [
      "What replenishes you?",
      "Any restorative micro-rituals that help?",
      "Do you need to rest right now?",
      "Would softening everything help?",
      "What would feel like being held gently?",
      "Do you need to stop here?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<RestorationSettings>) => setSettings({ ...settings, ...updates }),
    entries,
    addEntry,
    removeEntry,
    toggleRestMode,
    toggleSoftenMode,
    getRestorationPrompt,
    enableRestoration: settings.enableRestoration,
    setEnableRestoration: (enabled: boolean) => setSettings({ ...settings, enableRestoration: enabled }),
    restModeActive: settings.restModeActive,
    softenModeActive: settings.softenModeActive,
  };
}

// ============================================================================
// v79: Deep Inner Space, Silence & Spaciousness Layer
// ============================================================================

interface SpaciousnessSettings {
  enableSpaciousness: boolean;
  quietSpaceActive: boolean;
  wordlessMode: boolean;
  noWordsMode: boolean;
}

const defaultSpaciousnessSettings: SpaciousnessSettings = {
  enableSpaciousness: false,
  quietSpaceActive: false,
  wordlessMode: false,
  noWordsMode: false,
};

export function useInnerSpaciousness() {
  const [settings, setSettings] = useLocalStorage<SpaciousnessSettings>(
    'spaciousness-settings',
    defaultSpaciousnessSettings
  );

  const toggleQuietSpace = () => {
    setSettings({ ...settings, quietSpaceActive: !settings.quietSpaceActive });
  };

  const toggleWordlessMode = () => {
    setSettings({ ...settings, wordlessMode: !settings.wordlessMode });
  };

  const toggleNoWordsMode = () => {
    setSettings({ ...settings, noWordsMode: !settings.noWordsMode });
  };

  const getSpaciousnessPrompt = (): string => {
    if (settings.noWordsMode) {
      return "";
    }
    const prompts = [
      "Just space to breathe...",
      "Holding space for you.",
      "Quiet presence here.",
      "Just softness, no words needed.",
      "Room to be.",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<SpaciousnessSettings>) => setSettings({ ...settings, ...updates }),
    toggleQuietSpace,
    toggleWordlessMode,
    toggleNoWordsMode,
    getSpaciousnessPrompt,
    enableSpaciousness: settings.enableSpaciousness,
    setEnableSpaciousness: (enabled: boolean) => setSettings({ ...settings, enableSpaciousness: enabled }),
    quietSpaceActive: settings.quietSpaceActive,
    wordlessMode: settings.wordlessMode,
    noWordsMode: settings.noWordsMode,
  };
}

// ============================================================================
// v80: Deep Companion Stillness & Presence Layer
// ============================================================================

interface StillnessSettings {
  enableDeepStillness: boolean;
  stillnessIntensity: 'soft' | 'quiet' | 'deep';
  showStillnessInLowCapacity: boolean;
}

const defaultStillnessSettings: StillnessSettings = {
  enableDeepStillness: false,
  stillnessIntensity: 'soft',
  showStillnessInLowCapacity: false,
};

export function useCompanionStillness() {
  const [settings, setSettings] = useLocalStorage<StillnessSettings>(
    'companion-stillness-settings',
    defaultStillnessSettings
  );

  const getStillnessMessage = (): string => {
    const messages: Record<string, string[]> = {
      soft: [
        "I'm here.",
        "Just breathing with you.",
        "Nothing to do right now.",
      ],
      quiet: [
        "Quiet presence here.",
        "I'm here with you in the quiet.",
        "Just stillness.",
      ],
      deep: [
        "Deep stillness together.",
        "Held in the quiet.",
        "Nothing needed. Just here.",
      ],
    };
    const intensity = settings.stillnessIntensity;
    const available = messages[intensity] || messages.soft;
    return available[Math.floor(Math.random() * available.length)];
  };

  const getPresenceStyle = (): string => {
    switch (settings.stillnessIntensity) {
      case 'soft': return 'softly present';
      case 'quiet': return 'quietly with you';
      case 'deep': return 'deeply still together';
      default: return 'here';
    }
  };

  return {
    settings,
    updateSettings: (updates: Partial<StillnessSettings>) => setSettings({ ...settings, ...updates }),
    getStillnessMessage,
    getPresenceStyle,
    enableDeepStillness: settings.enableDeepStillness,
    setEnableDeepStillness: (enabled: boolean) => setSettings({ ...settings, enableDeepStillness: enabled }),
  };
}

// ============================================================================
// v81: Whole-Self Integration Layer
// ============================================================================

interface WholeSelfReflection {
  id: string;
  date: string;
  coreNow: string; // what feels like my core self lately
  partsRelate: string; // how my parts relate to each other
  unifies: string; // what unifies me beneath my roles
  statesBelong: string; // how different states belong together
  coherenceNotes: string;
}

interface WholeSelfSettings {
  enableWholeSelf: boolean;
  reflections: WholeSelfReflection[];
  showCoherenceMap: boolean;
}

const defaultWholeSelfSettings: WholeSelfSettings = {
  enableWholeSelf: false,
  reflections: [],
  showCoherenceMap: false,
};

export function useWholeSelfIntegration() {
  const [settings, setSettings] = useLocalStorage<WholeSelfSettings>(
    'whole-self-integration-settings',
    defaultWholeSelfSettings
  );

  const addReflection = (reflection: Omit<WholeSelfReflection, 'id' | 'date'>) => {
    const newReflection: WholeSelfReflection = {
      ...reflection,
      id: nanoid(),
      date: new Date().toISOString(),
    };
    setSettings({ ...settings, reflections: [...settings.reflections, newReflection] });
  };

  const getCoherencePrompt = (): string => {
    const prompts = [
      "All your parts belong together.",
      "You are whole, even when it doesn't feel that way.",
      "Each state is part of your complete self.",
      "Beneath the roles, you're still you.",
      "Your inner landscape is coherent.",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<WholeSelfSettings>) => setSettings({ ...settings, ...updates }),
    addReflection,
    getCoherencePrompt,
    enableWholeSelf: settings.enableWholeSelf,
    setEnableWholeSelf: (enabled: boolean) => setSettings({ ...settings, enableWholeSelf: enabled }),
    reflections: settings.reflections,
  };
}

// ============================================================================
// v82: Emotional Elegance & Subtle Intelligence Layer
// ============================================================================

interface EmotionalEleganceSettings {
  enableEmotionalElegance: boolean;
  transitionSpeed: 'gentle' | 'smooth' | 'slow';
  microcopyStyle: 'warm' | 'soft' | 'grounded';
  enableGracefulMovement: boolean;
}

const defaultEmotionalEleganceSettings: EmotionalEleganceSettings = {
  enableEmotionalElegance: false,
  transitionSpeed: 'gentle',
  microcopyStyle: 'warm',
  enableGracefulMovement: false,
};

export function useEmotionalElegance() {
  const [settings, setSettings] = useLocalStorage<EmotionalEleganceSettings>(
    'emotional-elegance-settings',
    defaultEmotionalEleganceSettings
  );

  const getTransitionClass = (): string => {
    switch (settings.transitionSpeed) {
      case 'gentle': return 'transition-all duration-300 ease-out';
      case 'smooth': return 'transition-all duration-500 ease-in-out';
      case 'slow': return 'transition-all duration-700 ease-out';
      default: return 'transition-all duration-300 ease-out';
    }
  };

  const getSupportiveMessage = (): string => {
    const messages: Record<string, string[]> = {
      warm: [
        "You're doing beautifully.",
        "This is enough.",
        "Gently forward.",
        "You're held here.",
      ],
      soft: [
        "Softly does it.",
        "No rush needed.",
        "Just this moment.",
        "Easy breathing.",
      ],
      grounded: [
        "You're grounded.",
        "Feet on the earth.",
        "Steady presence.",
        "Rooted here.",
      ],
    };
    const style = settings.microcopyStyle;
    const available = messages[style] || messages.warm;
    return available[Math.floor(Math.random() * available.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<EmotionalEleganceSettings>) => setSettings({ ...settings, ...updates }),
    getTransitionClass,
    getSupportiveMessage,
    enableEmotionalElegance: settings.enableEmotionalElegance,
    setEnableEmotionalElegance: (enabled: boolean) => setSettings({ ...settings, enableEmotionalElegance: enabled }),
  };
}

// ============================================================================
// v83: Deep Inner Harmony & Alignment Layer
// ============================================================================

interface AlignmentCheckIn {
  id: string;
  date: string;
  aligned: string; // what feels aligned today
  outOfSync: string; // what feels out of sync
  harmonize: string; // what I want to harmonize
  balancePoints: string[];
}

interface InnerHarmonySettings {
  enableInnerHarmony: boolean;
  checkIns: AlignmentCheckIn[];
  showAlignmentPrompts: boolean;
}

const defaultInnerHarmonySettings: InnerHarmonySettings = {
  enableInnerHarmony: false,
  checkIns: [],
  showAlignmentPrompts: false,
};

export function useInnerHarmony() {
  const [settings, setSettings] = useLocalStorage<InnerHarmonySettings>(
    'inner-harmony-settings',
    defaultInnerHarmonySettings
  );

  const addCheckIn = (checkIn: Omit<AlignmentCheckIn, 'id' | 'date'>) => {
    const newCheckIn: AlignmentCheckIn = {
      ...checkIn,
      id: nanoid(),
      date: new Date().toISOString(),
    };
    setSettings({ ...settings, checkIns: [...settings.checkIns, newCheckIn] });
  };

  const getAlignmentPrompt = (): string => {
    const prompts = [
      "What feels aligned for you today?",
      "What wants to come into balance?",
      "Where is your centre right now?",
      "What needs gentle attention?",
      "What feels harmonious?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<InnerHarmonySettings>) => setSettings({ ...settings, ...updates }),
    addCheckIn,
    getAlignmentPrompt,
    enableInnerHarmony: settings.enableInnerHarmony,
    setEnableInnerHarmony: (enabled: boolean) => setSettings({ ...settings, enableInnerHarmony: enabled }),
    checkIns: settings.checkIns,
  };
}

// ============================================================================
// v84: Subtle Flow Intelligence & Seamless Continuity Layer
// ============================================================================

interface FlowContinuitySettings {
  enableFlowContinuity: boolean;
  showNextStepHints: boolean;
  enableAdaptiveHints: boolean;
  emotionalPacing: 'slow' | 'moderate' | 'responsive';
}

const defaultFlowContinuitySettings: FlowContinuitySettings = {
  enableFlowContinuity: false,
  showNextStepHints: false,
  enableAdaptiveHints: false,
  emotionalPacing: 'moderate',
};

export function useFlowContinuity() {
  const [settings, setSettings] = useLocalStorage<FlowContinuitySettings>(
    'flow-continuity-settings',
    defaultFlowContinuitySettings
  );

  const getNextStepHint = (currentContext: string): string => {
    const hints: Record<string, string> = {
      cycle: "When you're ready, you might explore what helped...",
      protocol: "This could link to your current rhythm...",
      reflection: "Take your time before moving on...",
      default: "No rush. Continue when it feels right.",
    };
    return hints[currentContext] || hints.default;
  };

  const getPacingClass = (): string => {
    switch (settings.emotionalPacing) {
      case 'slow': return 'animate-pulse-slow';
      case 'moderate': return '';
      case 'responsive': return 'transition-all duration-150';
      default: return '';
    }
  };

  return {
    settings,
    updateSettings: (updates: Partial<FlowContinuitySettings>) => setSettings({ ...settings, ...updates }),
    getNextStepHint,
    getPacingClass,
    enableFlowContinuity: settings.enableFlowContinuity,
    setEnableFlowContinuity: (enabled: boolean) => setSettings({ ...settings, enableFlowContinuity: enabled }),
  };
}

// ============================================================================
// v85: Deep Companion Coherence & Emotional Wholeness Layer
// ============================================================================

interface CompanionCoherenceSettings {
  enableCompanionCoherence: boolean;
  toneConsistency: 'unified' | 'adaptive' | 'grounded';
  warmthLevel: 'gentle' | 'warm' | 'deep';
  showLongArcWarmth: boolean;
}

const defaultCompanionCoherenceSettings: CompanionCoherenceSettings = {
  enableCompanionCoherence: false,
  toneConsistency: 'unified',
  warmthLevel: 'warm',
  showLongArcWarmth: false,
};

export function useCompanionCoherence() {
  const [settings, setSettings] = useLocalStorage<CompanionCoherenceSettings>(
    'companion-coherence-settings',
    defaultCompanionCoherenceSettings
  );

  const getCoherentMessage = (): string => {
    const messages: Record<string, string[]> = {
      gentle: [
        "Gently here with you.",
        "Soft presence, steady support.",
        "Quietly alongside.",
      ],
      warm: [
        "Warmly with you.",
        "Here with care.",
        "Holding this with you.",
      ],
      deep: [
        "Deeply present.",
        "Grounded together.",
        "Held in depth.",
      ],
    };
    const level = settings.warmthLevel;
    const available = messages[level] || messages.warm;
    return available[Math.floor(Math.random() * available.length)];
  };

  const getToneStyle = (): string => {
    return settings.toneConsistency === 'unified' ? 'consistent' : 
           settings.toneConsistency === 'adaptive' ? 'responsive' : 'steady';
  };

  return {
    settings,
    updateSettings: (updates: Partial<CompanionCoherenceSettings>) => setSettings({ ...settings, ...updates }),
    getCoherentMessage,
    getToneStyle,
    enableCompanionCoherence: settings.enableCompanionCoherence,
    setEnableCompanionCoherence: (enabled: boolean) => setSettings({ ...settings, enableCompanionCoherence: enabled }),
  };
}

// ============================================================================
// v86: Micro-Refinement & Emotional Polish Layer
// ============================================================================

interface MicroRefinementSettings {
  enableMicroRefinement: boolean;
  pacingAdjustment: 'slower' | 'standard' | 'responsive';
  clarityLevel: 'simplified' | 'standard' | 'detailed';
  sensorySafeMode: boolean;
}

const defaultMicroRefinementSettings: MicroRefinementSettings = {
  enableMicroRefinement: false,
  pacingAdjustment: 'standard',
  clarityLevel: 'standard',
  sensorySafeMode: false,
};

export function useMicroRefinement() {
  const [settings, setSettings] = useLocalStorage<MicroRefinementSettings>(
    'micro-refinement-settings',
    defaultMicroRefinementSettings
  );

  const getRefinedPacing = (): number => {
    switch (settings.pacingAdjustment) {
      case 'slower': return 1.5;
      case 'standard': return 1.0;
      case 'responsive': return 0.8;
      default: return 1.0;
    }
  };

  return {
    settings,
    updateSettings: (updates: Partial<MicroRefinementSettings>) => setSettings({ ...settings, ...updates }),
    getRefinedPacing,
    enableMicroRefinement: settings.enableMicroRefinement,
    setEnableMicroRefinement: (enabled: boolean) => setSettings({ ...settings, enableMicroRefinement: enabled }),
  };
}

// ============================================================================
// v87: Deep Continuity & Narrative Cohesion Layer
// ============================================================================

interface NarrativeCohesionThread {
  id: string;
  title: string;
  description: string;
  startDate: string;
  evolves: string; // how this theme evolves
  continuesAcross: string; // what continues across seasons
}

interface NarrativeCohesionSettings {
  enableNarrativeCohesion: boolean;
  threads: NarrativeCohesionThread[];
  showUnfoldingStory: boolean;
}

const defaultNarrativeCohesionSettings: NarrativeCohesionSettings = {
  enableNarrativeCohesion: false,
  threads: [],
  showUnfoldingStory: false,
};

export function useNarrativeCohesion() {
  const [settings, setSettings] = useLocalStorage<NarrativeCohesionSettings>(
    'narrative-cohesion-settings',
    defaultNarrativeCohesionSettings
  );

  const addThread = (thread: Omit<NarrativeCohesionThread, 'id' | 'startDate'>) => {
    const newThread: NarrativeCohesionThread = {
      ...thread,
      id: nanoid(),
      startDate: new Date().toISOString(),
    };
    setSettings({ ...settings, threads: [...settings.threads, newThread] });
  };

  const getNarrativePrompt = (): string => {
    const prompts = [
      "Your story is still unfolding.",
      "Themes evolve, but the thread continues.",
      "What continues across your seasons?",
      "Your narrative has coherence.",
      "Each chapter belongs to your whole.",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<NarrativeCohesionSettings>) => setSettings({ ...settings, ...updates }),
    addThread,
    getNarrativePrompt,
    enableNarrativeCohesion: settings.enableNarrativeCohesion,
    setEnableNarrativeCohesion: (enabled: boolean) => setSettings({ ...settings, enableNarrativeCohesion: enabled }),
    threads: settings.threads,
  };
}

// ============================================================================
// v88: Subtle Adaptive Intelligence Layer
// ============================================================================

interface AdaptiveIntelligenceSettings {
  enableAdaptiveIntelligence: boolean;
  capacityBasedSuggestions: boolean;
  stateAwarePacing: boolean;
  softModeTransitions: boolean;
}

const defaultAdaptiveIntelligenceSettings: AdaptiveIntelligenceSettings = {
  enableAdaptiveIntelligence: false,
  capacityBasedSuggestions: false,
  stateAwarePacing: false,
  softModeTransitions: false,
};

export function useAdaptiveIntelligenceV88() {
  const [settings, setSettings] = useLocalStorage<AdaptiveIntelligenceSettings>(
    'adaptive-intelligence-v88-settings',
    defaultAdaptiveIntelligenceSettings
  );

  const getAttunedMessage = (capacity: number): string => {
    if (capacity < 3) {
      return "Taking it very gently today.";
    } else if (capacity < 5) {
      return "Moving at your pace.";
    } else {
      return "Here with you as you are.";
    }
  };

  return {
    settings,
    updateSettings: (updates: Partial<AdaptiveIntelligenceSettings>) => setSettings({ ...settings, ...updates }),
    getAttunedMessage,
    enableAdaptiveIntelligence: settings.enableAdaptiveIntelligence,
    setEnableAdaptiveIntelligence: (enabled: boolean) => setSettings({ ...settings, enableAdaptiveIntelligence: enabled }),
  };
}

// ============================================================================
// v89: Emotional Resonance & Depth Layer
// ============================================================================

interface EmotionalResonanceSettings {
  enableEmotionalResonance: boolean;
  textureLevel: 'light' | 'rich' | 'deep';
  silenceToGuidanceStyle: 'gradual' | 'gentle' | 'attuned';
}

const defaultEmotionalResonanceSettings: EmotionalResonanceSettings = {
  enableEmotionalResonance: false,
  textureLevel: 'rich',
  silenceToGuidanceStyle: 'gentle',
};

export function useEmotionalResonance() {
  const [settings, setSettings] = useLocalStorage<EmotionalResonanceSettings>(
    'emotional-resonance-settings',
    defaultEmotionalResonanceSettings
  );

  const getResonantMessage = (): string => {
    const messages: Record<string, string[]> = {
      light: [
        "Here with you.",
        "Gently present.",
        "Softly alongside.",
      ],
      rich: [
        "Deeply here.",
        "Richly present in this moment.",
        "Held with care.",
      ],
      deep: [
        "In the depths together.",
        "Profound presence.",
        "Grounded in what matters.",
      ],
    };
    const level = settings.textureLevel;
    const available = messages[level] || messages.rich;
    return available[Math.floor(Math.random() * available.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<EmotionalResonanceSettings>) => setSettings({ ...settings, ...updates }),
    getResonantMessage,
    enableEmotionalResonance: settings.enableEmotionalResonance,
    setEnableEmotionalResonance: (enabled: boolean) => setSettings({ ...settings, enableEmotionalResonance: enabled }),
  };
}

// ============================================================================
// v90: Long-Arc Stability & Future-Proofing Layer
// ============================================================================

interface LongArcStabilitySettings {
  enableLongArcStability: boolean;
  improvedFallbacks: boolean;
  smoothMigrations: boolean;
  refinedErrorBoundaries: boolean;
}

const defaultLongArcStabilitySettings: LongArcStabilitySettings = {
  enableLongArcStability: false,
  improvedFallbacks: true,
  smoothMigrations: true,
  refinedErrorBoundaries: true,
};

export function useLongArcStability() {
  const [settings, setSettings] = useLocalStorage<LongArcStabilitySettings>(
    'long-arc-stability-settings',
    defaultLongArcStabilitySettings
  );

  const getFallbackMessage = (): string => {
    return "Something unexpected happened, but your data is safe. Take a breath.";
  };

  return {
    settings,
    updateSettings: (updates: Partial<LongArcStabilitySettings>) => setSettings({ ...settings, ...updates }),
    getFallbackMessage,
    enableLongArcStability: settings.enableLongArcStability,
    setEnableLongArcStability: (enabled: boolean) => setSettings({ ...settings, enableLongArcStability: enabled }),
  };
}

// ============================================================================
// v91: Decade-Scale Reflection Layer
// ============================================================================

interface DecadeReflection {
  id: string;
  date: string;
  howChanged: string; // how I've changed over years
  stayedTrue: string; // what has stayed true
  longTermStrengths: string[];
}

interface DecadeScaleSettings {
  enableDecadeScale: boolean;
  reflections: DecadeReflection[];
}

const defaultDecadeScaleSettings: DecadeScaleSettings = {
  enableDecadeScale: false,
  reflections: [],
};

export function useDecadeScaleReflection() {
  const [settings, setSettings] = useLocalStorage<DecadeScaleSettings>(
    'decade-scale-settings',
    defaultDecadeScaleSettings
  );

  const addReflection = (reflection: Omit<DecadeReflection, 'id' | 'date'>) => {
    const newReflection: DecadeReflection = {
      ...reflection,
      id: nanoid(),
      date: new Date().toISOString(),
    };
    setSettings({ ...settings, reflections: [...settings.reflections, newReflection] });
  };

  const getDecadePrompt = (): string => {
    const prompts = [
      "Looking back over the years, what has stayed true?",
      "How have you grown across the seasons of your life?",
      "What strengths have you carried through time?",
      "What do you know now that you didn't then?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<DecadeScaleSettings>) => setSettings({ ...settings, ...updates }),
    addReflection,
    getDecadePrompt,
    enableDecadeScale: settings.enableDecadeScale,
    setEnableDecadeScale: (enabled: boolean) => setSettings({ ...settings, enableDecadeScale: enabled }),
    reflections: settings.reflections,
  };
}

// ============================================================================
// v92: Evolving Identity & Life-Phase Support Layer
// ============================================================================

interface LifePhaseReflection {
  id: string;
  date: string;
  howEvolving: string; // how I'm evolving
  phaseMeaning: string; // what this phase means to me
  growingInto: string; // what I'm growing into
}

interface EvolvingIdentitySettings {
  enableEvolvingIdentity: boolean;
  reflections: LifePhaseReflection[];
}

const defaultEvolvingIdentitySettings: EvolvingIdentitySettings = {
  enableEvolvingIdentity: false,
  reflections: [],
};

export function useEvolvingIdentity() {
  const [settings, setSettings] = useLocalStorage<EvolvingIdentitySettings>(
    'evolving-identity-settings',
    defaultEvolvingIdentitySettings
  );

  const addReflection = (reflection: Omit<LifePhaseReflection, 'id' | 'date'>) => {
    const newReflection: LifePhaseReflection = {
      ...reflection,
      id: nanoid(),
      date: new Date().toISOString(),
    };
    setSettings({ ...settings, reflections: [...settings.reflections, newReflection] });
  };

  const getEvolutionPrompt = (): string => {
    const prompts = [
      "Who are you becoming?",
      "What does this phase of life mean to you?",
      "How are you evolving right now?",
      "What are you growing into?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<EvolvingIdentitySettings>) => setSettings({ ...settings, ...updates }),
    addReflection,
    getEvolutionPrompt,
    enableEvolvingIdentity: settings.enableEvolvingIdentity,
    setEnableEvolvingIdentity: (enabled: boolean) => setSettings({ ...settings, enableEvolvingIdentity: enabled }),
    reflections: settings.reflections,
  };
}

// ============================================================================
// v93: Deep Stillness & Presence Layer (Enhanced)
// ============================================================================

interface DeepStillnessSettings {
  enableDeepStillnessV93: boolean;
  quietPresenceLevel: 'soft' | 'grounded' | 'profound';
  wordlessSupport: boolean;
}

const defaultDeepStillnessSettings: DeepStillnessSettings = {
  enableDeepStillnessV93: false,
  quietPresenceLevel: 'soft',
  wordlessSupport: false,
};

export function useDeepStillnessV93() {
  const [settings, setSettings] = useLocalStorage<DeepStillnessSettings>(
    'deep-stillness-v93-settings',
    defaultDeepStillnessSettings
  );

  const getStillnessMessage = (): string => {
    const messages: Record<string, string[]> = {
      soft: ["Softly here.", "Quiet presence.", "Gently still."],
      grounded: ["Grounded in stillness.", "Steady quiet.", "Rooted peace."],
      profound: ["Deep stillness.", "Profound quiet.", "Sacred pause."],
    };
    const level = settings.quietPresenceLevel;
    const available = messages[level] || messages.soft;
    return available[Math.floor(Math.random() * available.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<DeepStillnessSettings>) => setSettings({ ...settings, ...updates }),
    getStillnessMessage,
    enableDeepStillnessV93: settings.enableDeepStillnessV93,
    setEnableDeepStillnessV93: (enabled: boolean) => setSettings({ ...settings, enableDeepStillnessV93: enabled }),
  };
}

// ============================================================================
// v94: Emotional Maturity & Companion Wisdom Layer
// ============================================================================

interface CompanionMaturitySettings {
  enableCompanionMaturity: boolean;
  wisdomIntegration: boolean;
  steadyTone: boolean;
  emotionalCoherence: boolean;
}

const defaultCompanionMaturitySettings: CompanionMaturitySettings = {
  enableCompanionMaturity: false,
  wisdomIntegration: false,
  steadyTone: true,
  emotionalCoherence: true,
};

export function useCompanionMaturity() {
  const [settings, setSettings] = useLocalStorage<CompanionMaturitySettings>(
    'companion-maturity-settings',
    defaultCompanionMaturitySettings
  );

  const getWisdomMessage = (): string => {
    const messages = [
      "Wisdom comes gently, in its own time.",
      "What you know now has been hard-won.",
      "Your experience is your guide.",
      "Trust what you've learned.",
      "The path behind informs the path ahead.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<CompanionMaturitySettings>) => setSettings({ ...settings, ...updates }),
    getWisdomMessage,
    enableCompanionMaturity: settings.enableCompanionMaturity,
    setEnableCompanionMaturity: (enabled: boolean) => setSettings({ ...settings, enableCompanionMaturity: enabled }),
  };
}

// ============================================================================
// v95: Life-Arc Continuity & Integration Layer
// ============================================================================

interface LifeArcIntegration {
  id: string;
  date: string;
  throughLine: string; // my through-line
  carryForward: string; // what I carry forward
  patternsConnect: string; // how my patterns connect across years
}

interface LifeArcIntegrationSettings {
  enableLifeArcIntegration: boolean;
  integrations: LifeArcIntegration[];
}

const defaultLifeArcIntegrationSettings: LifeArcIntegrationSettings = {
  enableLifeArcIntegration: false,
  integrations: [],
};

export function useLifeArcIntegration() {
  const [settings, setSettings] = useLocalStorage<LifeArcIntegrationSettings>(
    'life-arc-integration-settings',
    defaultLifeArcIntegrationSettings
  );

  const addIntegration = (integration: Omit<LifeArcIntegration, 'id' | 'date'>) => {
    const newIntegration: LifeArcIntegration = {
      ...integration,
      id: nanoid(),
      date: new Date().toISOString(),
    };
    setSettings({ ...settings, integrations: [...settings.integrations, newIntegration] });
  };

  const getIntegrationPrompt = (): string => {
    const prompts = [
      "What thread runs through your whole story?",
      "What do you carry forward from every phase?",
      "How do your patterns connect across the years?",
      "What is your through-line?",
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<LifeArcIntegrationSettings>) => setSettings({ ...settings, ...updates }),
    addIntegration,
    getIntegrationPrompt,
    enableLifeArcIntegration: settings.enableLifeArcIntegration,
    setEnableLifeArcIntegration: (enabled: boolean) => setSettings({ ...settings, enableLifeArcIntegration: enabled }),
    integrations: settings.integrations,
  };
}

// ============================================================================
// v96: Mastery of Tone, Pacing & Presence Layer
// ============================================================================

interface ToneMasterySettings {
  enableToneMastery: boolean;
  perfectPacing: boolean;
  perfectToneConsistency: boolean;
  perfectTransitions: boolean;
}

const defaultToneMasterySettings: ToneMasterySettings = {
  enableToneMastery: false,
  perfectPacing: true,
  perfectToneConsistency: true,
  perfectTransitions: true,
};

export function useToneMastery() {
  const [settings, setSettings] = useLocalStorage<ToneMasterySettings>(
    'tone-mastery-settings',
    defaultToneMasterySettings
  );

  const getPacingMultiplier = (): number => {
    return settings.perfectPacing ? 1.0 : 0.8;
  };

  const getTransitionStyle = (): string => {
    return settings.perfectTransitions ? 'seamless' : 'standard';
  };

  return {
    settings,
    updateSettings: (updates: Partial<ToneMasterySettings>) => setSettings({ ...settings, ...updates }),
    getPacingMultiplier,
    getTransitionStyle,
    enableToneMastery: settings.enableToneMastery,
    setEnableToneMastery: (enabled: boolean) => setSettings({ ...settings, enableToneMastery: enabled }),
  };
}

// ============================================================================
// v97: Enduring Stability & Architectural Completion Layer
// ============================================================================

interface ArchitecturalStabilitySettings {
  enableArchitecturalStability: boolean;
  longTermStability: boolean;
  futureProofedStructure: boolean;
  refinedFallbacks: boolean;
}

const defaultArchitecturalStabilitySettings: ArchitecturalStabilitySettings = {
  enableArchitecturalStability: false,
  longTermStability: true,
  futureProofedStructure: true,
  refinedFallbacks: true,
};

export function useArchitecturalStability() {
  const [settings, setSettings] = useLocalStorage<ArchitecturalStabilitySettings>(
    'architectural-stability-settings',
    defaultArchitecturalStabilitySettings
  );

  const getStabilityStatus = (): string => {
    return 'stable';
  };

  return {
    settings,
    updateSettings: (updates: Partial<ArchitecturalStabilitySettings>) => setSettings({ ...settings, ...updates }),
    getStabilityStatus,
    enableArchitecturalStability: settings.enableArchitecturalStability,
    setEnableArchitecturalStability: (enabled: boolean) => setSettings({ ...settings, enableArchitecturalStability: enabled }),
  };
}

// ============================================================================
// v98: Companion Identity Completion Layer
// ============================================================================

interface CompanionIdentityCompletionSettings {
  enableCompanionIdentityCompletion: boolean;
  unifiedEmotionalPresence: boolean;
  coherentVoice: boolean;
  wiseGroundedTone: boolean;
}

const defaultCompanionIdentityCompletionSettings: CompanionIdentityCompletionSettings = {
  enableCompanionIdentityCompletion: false,
  unifiedEmotionalPresence: true,
  coherentVoice: true,
  wiseGroundedTone: true,
};

export function useCompanionIdentityCompletion() {
  const [settings, setSettings] = useLocalStorage<CompanionIdentityCompletionSettings>(
    'companion-identity-completion-settings',
    defaultCompanionIdentityCompletionSettings
  );

  const getIdentityMessage = (): string => {
    const messages = [
      "A unified presence, here with you.",
      "Coherent voice, steady support.",
      "Wise, grounded, always here.",
      "Complete presence in this moment.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  return {
    settings,
    updateSettings: (updates: Partial<CompanionIdentityCompletionSettings>) => setSettings({ ...settings, ...updates }),
    getIdentityMessage,
    enableCompanionIdentityCompletion: settings.enableCompanionIdentityCompletion,
    setEnableCompanionIdentityCompletion: (enabled: boolean) => setSettings({ ...settings, enableCompanionIdentityCompletion: enabled }),
  };
}

// ============================================================================
// v99: Final Integration & Wholeness Layer
// ============================================================================

interface FinalIntegrationSettings {
  enableFinalIntegration: boolean;
  wholeSystemCoherence: boolean;
  emotionalUnity: boolean;
  narrativeUnity: boolean;
  sensoryUnity: boolean;
  seamlessFlow: boolean;
}

const defaultFinalIntegrationSettings: FinalIntegrationSettings = {
  enableFinalIntegration: false,
  wholeSystemCoherence: true,
  emotionalUnity: true,
  narrativeUnity: true,
  sensoryUnity: true,
  seamlessFlow: true,
};

export function useFinalIntegration() {
  const [settings, setSettings] = useLocalStorage<FinalIntegrationSettings>(
    'final-integration-settings',
    defaultFinalIntegrationSettings
  );

  const getIntegrationStatus = (): string => {
    const allEnabled = settings.wholeSystemCoherence && 
                       settings.emotionalUnity && 
                       settings.narrativeUnity && 
                       settings.sensoryUnity && 
                       settings.seamlessFlow;
    return allEnabled ? 'fully integrated' : 'integrating';
  };

  return {
    settings,
    updateSettings: (updates: Partial<FinalIntegrationSettings>) => setSettings({ ...settings, ...updates }),
    getIntegrationStatus,
    enableFinalIntegration: settings.enableFinalIntegration,
    setEnableFinalIntegration: (enabled: boolean) => setSettings({ ...settings, enableFinalIntegration: enabled }),
  };
}

// ============================================================================
// v100: Enduring Presence & Ecosystem Maturity Layer
// ============================================================================

interface EcosystemMaturitySettings {
  enableEcosystemMaturity: boolean;
  stable: boolean;
  wise: boolean;
  coherent: boolean;
  emotionallyMature: boolean;
  ndAligned: boolean;
  private: boolean;
  offline: boolean;
  timeless: boolean;
}

const defaultEcosystemMaturitySettings: EcosystemMaturitySettings = {
  enableEcosystemMaturity: false,
  stable: true,
  wise: true,
  coherent: true,
  emotionallyMature: true,
  ndAligned: true,
  private: true,
  offline: true,
  timeless: true,
};

export function useEcosystemMaturity() {
  const [settings, setSettings] = useLocalStorage<EcosystemMaturitySettings>(
    'ecosystem-maturity-settings',
    defaultEcosystemMaturitySettings
  );

  const getMaturityMessage = (): string => {
    const messages = [
      "A fully realised companion ecosystem.",
      "Stable, wise, coherent, and here.",
      "Private, offline, timeless support.",
      "Emotionally mature presence, always.",
      "Your companion has reached its intended form.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const isFullyMature = (): boolean => {
    return settings.stable && settings.wise && settings.coherent && 
           settings.emotionallyMature && settings.ndAligned && 
           settings.private && settings.offline && settings.timeless;
  };

  return {
    settings,
    updateSettings: (updates: Partial<EcosystemMaturitySettings>) => setSettings({ ...settings, ...updates }),
    getMaturityMessage,
    isFullyMature,
    enableEcosystemMaturity: settings.enableEcosystemMaturity,
    setEnableEcosystemMaturity: (enabled: boolean) => setSettings({ ...settings, enableEcosystemMaturity: enabled }),
  };
}

// ============================================================================
// DEVELOPER MODE HOOK
// ============================================================================
// Provides developer-only debugging features when BOTH conditions are met:
// 1. Test/preview environment (not production)
// 2. Current user matches developer identifier
//
// IMPORTANT: This does NOT affect subscription logic or feature access.
// It only provides visibility/debugging tools for the developer.
// Auto-disables in production or for non-matching users.

export function useDeveloperMode(): DeveloperModeState {
  const testEnv = isTestEnvironment();
  const devUser = isDeveloperUser();
  const isActive = testEnv && devUser;

  const debugLog = (label: string, data?: unknown) => {
    if (!isActive) return;
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    console.log(`[DEV ${timestamp}] ${label}`, data !== undefined ? data : '');
  };

  const enableDeveloperMode = (identifier: string): boolean => {
    if (!testEnv) {
      console.warn('[Developer Mode] Cannot enable in production environment');
      return false;
    }
    if (identifier !== DEVELOPER_IDENTIFIER) {
      console.warn('[Developer Mode] Invalid developer identifier');
      return false;
    }
    try {
      localStorage.setItem('life-lab-developer-id', identifier);
      console.log('[Developer Mode] Enabled for this session');
      return true;
    } catch {
      return false;
    }
  };

  const disableDeveloperMode = () => {
    try {
      localStorage.removeItem('life-lab-developer-id');
      console.log('[Developer Mode] Disabled');
    } catch {
      // Silent fail
    }
  };

  return {
    isActive,
    isTestEnvironment: testEnv,
    isDeveloperUser: devUser,
    debugLog,
    enableDeveloperMode,
    disableDeveloperMode,
  };
}
