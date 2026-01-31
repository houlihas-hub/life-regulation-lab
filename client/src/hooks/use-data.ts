import { useLocalStorage } from "./use-local-storage";
import { ManualSection, Cycle, Experiment } from "@shared/schema";
import { nanoid } from "nanoid";

// Default Data
const DEFAULT_MANUAL_SECTIONS: ManualSection[] = [
  { id: "1", title: "Patterns", content: "Common triggers include sensory overload, unexpected schedule changes, and hunger.", order: 0, isCustom: false },
  { id: "2", title: "Early Signs", content: "Clenched jaw, shallow breathing, irritability, inability to focus on speech.", order: 1, isCustom: false },
  { id: "3", title: "Shutdown Profile", content: "Need quiet, dark room. No questions. Weighted blanket.", order: 2, isCustom: false },
  { id: "4", title: "Aftermath Needs", content: "Hydration, gentle movement, validation, low cognitive load tasks.", order: 3, isCustom: false },
  { id: "5", title: "Re-Entry Plan", content: "Start with one small task. Communicate status to team/family.", order: 4, isCustom: false },
  { id: "6", title: "Working Rules", content: "No meetings before 10am. Headphones on means 'do not disturb'.", order: 5, isCustom: false },
];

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

  return { sections, addSection, updateSection, deleteSection, reorderSections };
}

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
  };
  
  const updateCycle = (id: string, updates: Partial<Cycle>) => {
    setCycles(rawCycles.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCycle = (id: string) => {
    setCycles(rawCycles.filter(c => c.id !== id));
  };

  return { cycles, addCycle, updateCycle, deleteCycle };
}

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

export function useSettings() {
  // Using strings for simplified localStorage handling of complex objects not recommended without parsing
  // But for simple key-value export/import, we can just access the keys directly in the component
  
  const resetAllData = () => {
    if (confirm("Are you sure? This will delete ALL data permanently.")) {
      localStorage.removeItem("life-lab-manual");
      localStorage.removeItem("life-lab-cycles");
      localStorage.removeItem("life-lab-experiments");
      window.location.reload();
    }
  };

  return { resetAllData };
}
