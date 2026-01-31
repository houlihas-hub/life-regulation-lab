import { Cycle, Experiment } from "@shared/schema";
import { BodyFactorEntry, Protocol } from "@/hooks/use-data";

export interface PatternMemory {
  recurringTriggers: TriggerPattern[];
  recurringStates: StatePattern[];
  effectiveActions: ActionPattern[];
  ineffectiveActions: ActionPattern[];
  bodyFactorCorrelations: BodyFactorCorrelation[];
  lastUpdated: string;
}

export interface TriggerPattern {
  trigger: string;
  count: number;
  avgRecoveryMinutes: number;
  commonStates: string[];
  lastOccurred: string;
}

export interface StatePattern {
  state: string;
  count: number;
  avgRecoveryMinutes: number;
  commonTriggers: string[];
  lastOccurred: string;
}

export interface ActionPattern {
  action: string;
  useCount: number;
  successRate: number;
  associatedTriggers: string[];
  associatedStates: string[];
}

export interface BodyFactorCorrelation {
  factor: 'sleep' | 'food' | 'hydration' | 'sensoryLoad' | 'socialLoad';
  lowValueShutdownRate: number;
  highValueShutdownRate: number;
  correlation: 'positive' | 'negative' | 'neutral';
  strength: 'strong' | 'moderate' | 'weak';
}

const STORAGE_KEY = 'life-lab-pattern-memory';

export function getPatternMemory(): PatternMemory {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load pattern memory', e);
  }
  return createEmptyPatternMemory();
}

function createEmptyPatternMemory(): PatternMemory {
  return {
    recurringTriggers: [],
    recurringStates: [],
    effectiveActions: [],
    ineffectiveActions: [],
    bodyFactorCorrelations: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function savePatternMemory(memory: PatternMemory): void {
  try {
    memory.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch (e) {
    console.error('Failed to save pattern memory', e);
  }
}

export function analyzePatterns(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[]
): PatternMemory {
  const memory = createEmptyPatternMemory();
  
  if (cycles.length === 0) {
    return memory;
  }

  // Analyze recurring triggers
  const triggerCounts: Record<string, { count: number; recoveries: number[]; states: string[]; lastDate: Date }> = {};
  cycles.forEach(cycle => {
    if (cycle.trigger) {
      const trigger = cycle.trigger.toLowerCase().trim();
      if (!triggerCounts[trigger]) {
        triggerCounts[trigger] = { count: 0, recoveries: [], states: [], lastDate: new Date(0) };
      }
      triggerCounts[trigger].count++;
      if (cycle.recoveryDuration) {
        triggerCounts[trigger].recoveries.push(Number(cycle.recoveryDuration));
      }
      if (cycle.state) {
        triggerCounts[trigger].states.push(cycle.state);
      }
      const cycleDate = new Date(cycle.date);
      if (cycleDate > triggerCounts[trigger].lastDate) {
        triggerCounts[trigger].lastDate = cycleDate;
      }
    }
  });

  memory.recurringTriggers = Object.entries(triggerCounts)
    .filter(([_, data]) => data.count >= 2)
    .map(([trigger, data]) => ({
      trigger,
      count: data.count,
      avgRecoveryMinutes: data.recoveries.length > 0 
        ? Math.round(data.recoveries.reduce((a, b) => a + b, 0) / data.recoveries.length) 
        : 0,
      commonStates: Array.from(new Set(data.states)).slice(0, 3),
      lastOccurred: data.lastDate.toISOString(),
    }))
    .sort((a, b) => b.count - a.count);

  // Analyze recurring states
  const stateCounts: Record<string, { count: number; recoveries: number[]; triggers: string[]; lastDate: Date }> = {};
  cycles.forEach(cycle => {
    if (cycle.state) {
      const state = cycle.state.toLowerCase().trim();
      if (!stateCounts[state]) {
        stateCounts[state] = { count: 0, recoveries: [], triggers: [], lastDate: new Date(0) };
      }
      stateCounts[state].count++;
      if (cycle.recoveryDuration) {
        stateCounts[state].recoveries.push(Number(cycle.recoveryDuration));
      }
      if (cycle.trigger) {
        stateCounts[state].triggers.push(cycle.trigger);
      }
      const cycleDate = new Date(cycle.date);
      if (cycleDate > stateCounts[state].lastDate) {
        stateCounts[state].lastDate = cycleDate;
      }
    }
  });

  memory.recurringStates = Object.entries(stateCounts)
    .filter(([_, data]) => data.count >= 2)
    .map(([state, data]) => ({
      state,
      count: data.count,
      avgRecoveryMinutes: data.recoveries.length > 0 
        ? Math.round(data.recoveries.reduce((a, b) => a + b, 0) / data.recoveries.length) 
        : 0,
      commonTriggers: Array.from(new Set(data.triggers)).slice(0, 3),
      lastOccurred: data.lastDate.toISOString(),
    }))
    .sort((a, b) => b.count - a.count);

  // Analyze effective and ineffective actions
  const actionStats: Record<string, { helped: number; didntHelp: number; triggers: string[]; states: string[] }> = {};
  
  cycles.forEach(cycle => {
    if (cycle.whatHelped) {
      const actions = cycle.whatHelped.split(',').map(a => a.trim().toLowerCase()).filter(Boolean);
      actions.forEach(action => {
        if (!actionStats[action]) {
          actionStats[action] = { helped: 0, didntHelp: 0, triggers: [], states: [] };
        }
        actionStats[action].helped++;
        if (cycle.trigger) actionStats[action].triggers.push(cycle.trigger);
        if (cycle.state) actionStats[action].states.push(cycle.state);
      });
    }
    if (cycle.whatDidnt) {
      const actions = cycle.whatDidnt.split(',').map((a: string) => a.trim().toLowerCase()).filter(Boolean);
      actions.forEach((action: string) => {
        if (!actionStats[action]) {
          actionStats[action] = { helped: 0, didntHelp: 0, triggers: [], states: [] };
        }
        actionStats[action].didntHelp++;
        if (cycle.trigger) actionStats[action].triggers.push(cycle.trigger);
        if (cycle.state) actionStats[action].states.push(cycle.state);
      });
    }
  });

  Object.entries(actionStats).forEach(([action, stats]) => {
    const total = stats.helped + stats.didntHelp;
    const successRate = total > 0 ? stats.helped / total : 0;
    
    const pattern: ActionPattern = {
      action,
      useCount: total,
      successRate,
      associatedTriggers: Array.from(new Set(stats.triggers)).slice(0, 3),
      associatedStates: Array.from(new Set(stats.states)).slice(0, 3),
    };

    if (successRate >= 0.6 && stats.helped >= 2) {
      memory.effectiveActions.push(pattern);
    } else if (successRate < 0.4 && stats.didntHelp >= 2) {
      memory.ineffectiveActions.push(pattern);
    }
  });

  memory.effectiveActions.sort((a, b) => b.successRate - a.successRate);
  memory.ineffectiveActions.sort((a, b) => a.successRate - b.successRate);

  // Analyze body factor correlations
  if (bodyFactors.length >= 7 && cycles.length >= 3) {
    const factors: Array<'sleep' | 'food' | 'hydration' | 'sensoryLoad' | 'socialLoad'> = 
      ['sleep', 'food', 'hydration', 'sensoryLoad', 'socialLoad'];
    
    factors.forEach(factor => {
      const lowDays: Date[] = [];
      const highDays: Date[] = [];
      
      bodyFactors.forEach(bf => {
        const date = new Date(bf.date);
        date.setHours(0, 0, 0, 0);
        const value = bf[factor];
        if (value <= 2) {
          lowDays.push(date);
        } else if (value >= 4) {
          highDays.push(date);
        }
      });

      let lowDayShutdowns = 0;
      let highDayShutdowns = 0;

      cycles.forEach(cycle => {
        const cycleDate = new Date(cycle.date);
        cycleDate.setHours(0, 0, 0, 0);
        const cycleTime = cycleDate.getTime();
        
        if (lowDays.some(d => d.getTime() === cycleTime)) {
          lowDayShutdowns++;
        }
        if (highDays.some(d => d.getTime() === cycleTime)) {
          highDayShutdowns++;
        }
      });

      const lowRate = lowDays.length > 0 ? lowDayShutdowns / lowDays.length : 0;
      const highRate = highDays.length > 0 ? highDayShutdowns / highDays.length : 0;
      
      let correlation: 'positive' | 'negative' | 'neutral' = 'neutral';
      let strength: 'strong' | 'moderate' | 'weak' = 'weak';
      
      const diff = Math.abs(lowRate - highRate);
      if (diff >= 0.3) {
        strength = 'strong';
      } else if (diff >= 0.15) {
        strength = 'moderate';
      }

      // For load factors, high = more shutdowns is expected
      if (factor === 'sensoryLoad' || factor === 'socialLoad') {
        if (highRate > lowRate + 0.1) correlation = 'positive';
        else if (lowRate > highRate + 0.1) correlation = 'negative';
      } else {
        // For sleep/food/hydration, low = more shutdowns is expected
        if (lowRate > highRate + 0.1) correlation = 'negative';
        else if (highRate > lowRate + 0.1) correlation = 'positive';
      }

      memory.bodyFactorCorrelations.push({
        factor,
        lowValueShutdownRate: Math.round(lowRate * 100) / 100,
        highValueShutdownRate: Math.round(highRate * 100) / 100,
        correlation,
        strength,
      });
    });
  }

  savePatternMemory(memory);
  return memory;
}

export function getTopTriggers(memory: PatternMemory, limit: number = 3): TriggerPattern[] {
  return memory.recurringTriggers.slice(0, limit);
}

export function getTopStates(memory: PatternMemory, limit: number = 3): StatePattern[] {
  return memory.recurringStates.slice(0, limit);
}

export function getBestActions(memory: PatternMemory, limit: number = 5): ActionPattern[] {
  return memory.effectiveActions.slice(0, limit);
}

export function getWorstActions(memory: PatternMemory, limit: number = 3): ActionPattern[] {
  return memory.ineffectiveActions.slice(0, limit);
}

export function getStrongCorrelations(memory: PatternMemory): BodyFactorCorrelation[] {
  return memory.bodyFactorCorrelations.filter(c => c.strength === 'strong' || c.strength === 'moderate');
}
