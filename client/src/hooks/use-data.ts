import { useLocalStorage } from "./use-local-storage";
import { ManualSection, Cycle, Experiment } from "@shared/schema";
import { nanoid } from "nanoid";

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
  source: 'cycle' | 'experiment' | 'weekly_review';
  sourceId?: string;
  date: Date | string;
  addedToOM: boolean;
  omSectionId?: string;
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
