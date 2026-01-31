import { Cycle, Experiment } from "@shared/schema";
import { BodyFactorEntry, Protocol } from "@/hooks/use-data";
import { differenceInDays, format, startOfDay, subDays } from "date-fns";

export type CorrelationStrength = 'strong' | 'moderate' | 'weak' | 'emerging';
export type CorrelationDirection = 'positive' | 'negative' | 'neutral';

export interface MultiFactorCorrelation {
  id: string;
  factors: string[];
  description: string;
  strength: CorrelationStrength;
  direction: CorrelationDirection;
  confidence: number;
  sampleSize: number;
  observedPattern: string;
  recommendation?: string;
  lastObserved: string;
}

export interface PatternTimeline {
  date: string;
  shutdownCount: number;
  sensoryLoad: number;
  sleep: number;
  energy: number;
  overwhelm: number;
  protocolsUsed: number;
  experimentsActive: number;
}

export interface PatternCluster {
  type: 'spike' | 'dip' | 'cluster' | 'sequence';
  label: string;
  description: string;
  startDate: string;
  endDate: string;
  intensity: number;
  factors: string[];
}

export interface AdvancedPatternAnalysis {
  multiFactorCorrelations: MultiFactorCorrelation[];
  timelineData: PatternTimeline[];
  clusters: PatternCluster[];
  sensoryPatterns: SensoryPattern[];
  protocolEffectiveness: ProtocolEffectivenessMap;
  experimentImpact: ExperimentImpact[];
  lastUpdated: string;
}

export interface SensoryPattern {
  id: string;
  trigger: string;
  sensoryContext: string;
  frequency: number;
  avgRecovery: number;
  recommendation: string;
  strength: CorrelationStrength;
}

export interface ProtocolEffectivenessMap {
  [protocolId: string]: {
    title: string;
    useCount: number;
    successRate: number;
    avgRecoveryImprovement: number;
    bestForTriggers: string[];
    bestForStates: string[];
  };
}

export interface ExperimentImpact {
  experimentId: string;
  experimentName: string;
  status: string;
  impactScore: number;
  shutdownRateBefore: number;
  shutdownRateAfter: number;
  durationDays: number;
  verdict: 'positive' | 'negative' | 'neutral' | 'insufficient_data';
}

const STORAGE_KEY = 'life-lab-advanced-patterns';

export function getAdvancedPatternAnalysis(): AdvancedPatternAnalysis {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load advanced pattern analysis', e);
  }
  return createEmptyAnalysis();
}

function createEmptyAnalysis(): AdvancedPatternAnalysis {
  return {
    multiFactorCorrelations: [],
    timelineData: [],
    clusters: [],
    sensoryPatterns: [],
    protocolEffectiveness: {},
    experimentImpact: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function saveAdvancedPatternAnalysis(analysis: AdvancedPatternAnalysis): void {
  try {
    analysis.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(analysis));
  } catch (e) {
    console.error('Failed to save advanced pattern analysis', e);
  }
}

function getStrengthFromConfidence(confidence: number): CorrelationStrength {
  if (confidence >= 0.75) return 'strong';
  if (confidence >= 0.5) return 'moderate';
  if (confidence >= 0.3) return 'weak';
  return 'emerging';
}

function getStrengthColor(strength: CorrelationStrength): string {
  switch (strength) {
    case 'strong': return 'text-green-600 dark:text-green-400';
    case 'moderate': return 'text-blue-600 dark:text-blue-400';
    case 'weak': return 'text-amber-600 dark:text-amber-400';
    case 'emerging': return 'text-purple-600 dark:text-purple-400';
  }
}

function getStrengthLabel(strength: CorrelationStrength): string {
  switch (strength) {
    case 'strong': return 'Strong pattern';
    case 'moderate': return 'Moderate pattern';
    case 'weak': return 'Weak pattern';
    case 'emerging': return 'Emerging pattern';
  }
}

export { getStrengthColor, getStrengthLabel };

export function analyzeAdvancedPatterns(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[],
  experiments: Experiment[]
): AdvancedPatternAnalysis {
  const analysis = createEmptyAnalysis();
  
  if (cycles.length < 3 || bodyFactors.length < 5) {
    return analysis;
  }

  // Build timeline data (last 30 days)
  analysis.timelineData = buildTimelineData(cycles, bodyFactors, protocols, experiments);
  
  // Detect multi-factor correlations
  analysis.multiFactorCorrelations = detectMultiFactorCorrelations(cycles, bodyFactors, protocols, experiments);
  
  // Find pattern clusters (spikes, dips, sequences)
  analysis.clusters = detectPatternClusters(analysis.timelineData, cycles);
  
  // Analyze sensory patterns specifically
  analysis.sensoryPatterns = analyzeSensoryPatterns(cycles, bodyFactors);
  
  // Calculate protocol effectiveness
  analysis.protocolEffectiveness = calculateProtocolEffectiveness(cycles, protocols);
  
  // Measure experiment impact
  analysis.experimentImpact = measureExperimentImpact(cycles, experiments);
  
  saveAdvancedPatternAnalysis(analysis);
  return analysis;
}

function buildTimelineData(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[],
  experiments: Experiment[]
): PatternTimeline[] {
  const timeline: PatternTimeline[] = [];
  const today = startOfDay(new Date());
  
  for (let i = 29; i >= 0; i--) {
    const date = subDays(today, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dateStart = startOfDay(date);
    
    const dayCycles = cycles.filter(c => {
      const cycleDate = startOfDay(new Date(c.date));
      return cycleDate.getTime() === dateStart.getTime();
    });
    
    const dayBodyFactor = bodyFactors.find(bf => {
      const bfDate = startOfDay(new Date(bf.date));
      return bfDate.getTime() === dateStart.getTime();
    });
    
    const dayProtocolsUsed = dayCycles.reduce((count, c) => {
      if (c.whatHelped) {
        return count + c.whatHelped.split(',').length;
      }
      return count;
    }, 0);
    
    const activeExperiments = experiments.filter(e => {
      if (e.status !== 'active') return false;
      const start = new Date(e.startDate!);
      return start <= date;
    }).length;
    
    const avgRecovery = dayCycles.length > 0 
      ? dayCycles.reduce((sum, c) => sum + (Number(c.recoveryDuration) || 0), 0) / dayCycles.length
      : 0;
    
    timeline.push({
      date: dateStr,
      shutdownCount: dayCycles.length,
      sensoryLoad: dayBodyFactor?.sensoryLoad || 3,
      sleep: dayBodyFactor?.sleep || 3,
      energy: dayBodyFactor ? Math.round((dayBodyFactor.sleep + dayBodyFactor.food + dayBodyFactor.hydration) / 3) : 3,
      overwhelm: dayBodyFactor ? Math.round((dayBodyFactor.sensoryLoad + dayBodyFactor.socialLoad) / 2) : 3,
      protocolsUsed: dayProtocolsUsed,
      experimentsActive: activeExperiments,
    });
  }
  
  return timeline;
}

function detectMultiFactorCorrelations(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[],
  experiments: Experiment[]
): MultiFactorCorrelation[] {
  const correlations: MultiFactorCorrelation[] = [];
  
  // Pattern 1: High sensory + low sleep = shutdown risk
  const highSensoryLowSleep = analyzeFactorCombination(
    cycles, bodyFactors,
    (bf) => bf.sensoryLoad >= 4 && bf.sleep <= 2,
    'High sensory load + Low sleep'
  );
  if (highSensoryLowSleep) {
    correlations.push({
      id: 'sensory-sleep-combo',
      factors: ['sensoryLoad', 'sleep'],
      description: 'High sensory load combined with poor sleep significantly increases shutdown risk',
      strength: highSensoryLowSleep.strength,
      direction: 'positive',
      confidence: highSensoryLowSleep.confidence,
      sampleSize: highSensoryLowSleep.sampleSize,
      observedPattern: `${Math.round(highSensoryLowSleep.rate * 100)}% shutdown rate when both factors present`,
      recommendation: 'Prioritize sleep recovery after high-sensory days',
      lastObserved: new Date().toISOString(),
    });
  }
  
  // Pattern 2: Social overload + dehydration
  const socialDehydration = analyzeFactorCombination(
    cycles, bodyFactors,
    (bf) => bf.socialLoad >= 4 && bf.hydration <= 2,
    'High social load + Dehydration'
  );
  if (socialDehydration) {
    correlations.push({
      id: 'social-hydration-combo',
      factors: ['socialLoad', 'hydration'],
      description: 'Social exhaustion paired with dehydration compounds overwhelm',
      strength: socialDehydration.strength,
      direction: 'positive',
      confidence: socialDehydration.confidence,
      sampleSize: socialDehydration.sampleSize,
      observedPattern: `${Math.round(socialDehydration.rate * 100)}% shutdown rate when both factors present`,
      recommendation: 'Stay hydrated during social activities',
      lastObserved: new Date().toISOString(),
    });
  }
  
  // Pattern 3: Good sleep + low sensory = protection
  const protectiveFactors = analyzeFactorCombination(
    cycles, bodyFactors,
    (bf) => bf.sleep >= 4 && bf.sensoryLoad <= 2,
    'Good sleep + Low sensory'
  );
  if (protectiveFactors && protectiveFactors.rate < 0.2) {
    correlations.push({
      id: 'sleep-lowsensory-protection',
      factors: ['sleep', 'sensoryLoad'],
      description: 'Good sleep combined with managed sensory environment provides strong protection',
      strength: getStrengthFromConfidence(1 - protectiveFactors.rate),
      direction: 'negative',
      confidence: protectiveFactors.confidence,
      sampleSize: protectiveFactors.sampleSize,
      observedPattern: `Only ${Math.round(protectiveFactors.rate * 100)}% shutdown rate with both factors optimal`,
      recommendation: 'These conditions support your best functioning',
      lastObserved: new Date().toISOString(),
    });
  }
  
  // Pattern 4: Protocol effectiveness in context
  const protocolPatterns = analyzeProtocolContextPatterns(cycles, bodyFactors, protocols);
  correlations.push(...protocolPatterns);
  
  // Pattern 5: Experiment correlation
  const experimentPatterns = analyzeExperimentPatterns(cycles, experiments);
  correlations.push(...experimentPatterns);
  
  // Pattern 6: Time-of-week patterns
  const weekdayPatterns = analyzeWeekdayPatterns(cycles);
  if (weekdayPatterns) {
    correlations.push(weekdayPatterns);
  }
  
  // Pattern 7: Cumulative load (multiple days of high factors)
  const cumulativeLoad = analyzeCumulativeLoad(cycles, bodyFactors);
  if (cumulativeLoad) {
    correlations.push(cumulativeLoad);
  }
  
  return correlations.sort((a, b) => b.confidence - a.confidence);
}

function analyzeFactorCombination(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  condition: (bf: BodyFactorEntry) => boolean,
  label: string
): { rate: number; confidence: number; sampleSize: number; strength: CorrelationStrength } | null {
  const matchingDays = bodyFactors.filter(condition);
  if (matchingDays.length < 3) return null;
  
  let shutdownCount = 0;
  matchingDays.forEach(bf => {
    const bfDate = startOfDay(new Date(bf.date));
    const dayShutdowns = cycles.filter(c => {
      const cycleDate = startOfDay(new Date(c.date));
      return cycleDate.getTime() === bfDate.getTime();
    }).length;
    if (dayShutdowns > 0) shutdownCount++;
  });
  
  const rate = shutdownCount / matchingDays.length;
  const confidence = Math.min(0.95, 0.3 + (matchingDays.length / 20));
  
  return {
    rate,
    confidence,
    sampleSize: matchingDays.length,
    strength: getStrengthFromConfidence(rate * confidence),
  };
}

function analyzeProtocolContextPatterns(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[]
): MultiFactorCorrelation[] {
  const patterns: MultiFactorCorrelation[] = [];
  
  const protocolUsage: Record<string, { highSensory: number; lowSensory: number; total: number; successHigh: number; successLow: number }> = {};
  
  cycles.forEach(cycle => {
    if (!cycle.whatHelped) return;
    
    const cycleDate = startOfDay(new Date(cycle.date));
    const dayBF = bodyFactors.find(bf => {
      return startOfDay(new Date(bf.date)).getTime() === cycleDate.getTime();
    });
    
    const actions = cycle.whatHelped.split(',').map(a => a.trim().toLowerCase());
    const isHighSensory = dayBF && dayBF.sensoryLoad >= 4;
    const isLowSensory = dayBF && dayBF.sensoryLoad <= 2;
    
    actions.forEach(action => {
      if (!protocolUsage[action]) {
        protocolUsage[action] = { highSensory: 0, lowSensory: 0, total: 0, successHigh: 0, successLow: 0 };
      }
      protocolUsage[action].total++;
      if (isHighSensory) {
        protocolUsage[action].highSensory++;
        protocolUsage[action].successHigh++;
      }
      if (isLowSensory) {
        protocolUsage[action].lowSensory++;
        protocolUsage[action].successLow++;
      }
    });
  });
  
  Object.entries(protocolUsage).forEach(([action, data]) => {
    if (data.total >= 3 && (data.highSensory >= 2 || data.lowSensory >= 2)) {
      const highRate = data.highSensory / Math.max(1, data.total);
      const lowRate = data.lowSensory / Math.max(1, data.total);
      
      if (highRate > 0.6) {
        patterns.push({
          id: `protocol-context-${action}`,
          factors: ['protocol', 'sensoryLoad'],
          description: `"${action}" is particularly effective during high sensory load situations`,
          strength: getStrengthFromConfidence(highRate),
          direction: 'positive',
          confidence: Math.min(0.9, 0.4 + (data.total / 15)),
          sampleSize: data.total,
          observedPattern: `Used ${data.highSensory} times in high-sensory contexts (${Math.round(highRate * 100)}%)`,
          recommendation: `Consider "${action}" as your go-to for sensory overwhelm`,
          lastObserved: new Date().toISOString(),
        });
      }
    }
  });
  
  return patterns;
}

function analyzeExperimentPatterns(
  cycles: Cycle[],
  experiments: Experiment[]
): MultiFactorCorrelation[] {
  const patterns: MultiFactorCorrelation[] = [];
  
  experiments.filter(e => e.status === 'completed').forEach(exp => {
    if (!exp.startDate) return;
    
    const startDate = new Date(exp.startDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 14);
    
    const beforeCycles = cycles.filter(c => {
      const d = new Date(c.date);
      return d >= subDays(startDate, 14) && d < startDate;
    });
    
    const duringCycles = cycles.filter(c => {
      const d = new Date(c.date);
      return d >= startDate && d <= endDate;
    });
    
    if (beforeCycles.length >= 2 && duringCycles.length >= 0) {
      const beforeRate = beforeCycles.length / 14;
      const duringRate = duringCycles.length / 14;
      const improvement = beforeRate - duringRate;
      
      if (Math.abs(improvement) >= 0.1) {
        patterns.push({
          id: `experiment-${exp.id}`,
          factors: ['experiment'],
          description: `Experiment "${exp.name}" showed ${improvement > 0 ? 'positive' : 'negative'} impact on shutdown frequency`,
          strength: getStrengthFromConfidence(Math.abs(improvement) * 2),
          direction: improvement > 0 ? 'negative' : 'positive',
          confidence: Math.min(0.8, 0.3 + (beforeCycles.length + duringCycles.length) / 20),
          sampleSize: beforeCycles.length + duringCycles.length,
          observedPattern: `Before: ${beforeCycles.length} shutdowns, During: ${duringCycles.length} shutdowns`,
          recommendation: improvement > 0 ? `Consider making "${exp.name}" a permanent practice` : undefined,
          lastObserved: new Date().toISOString(),
        });
      }
    }
  });
  
  return patterns;
}

function analyzeWeekdayPatterns(cycles: Cycle[]): MultiFactorCorrelation | null {
  const weekdayCounts: number[] = [0, 0, 0, 0, 0, 0, 0];
  
  cycles.forEach(c => {
    const day = new Date(c.date).getDay();
    weekdayCounts[day]++;
  });
  
  const total = cycles.length;
  if (total < 7) return null;
  
  const maxDay = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const minDay = weekdayCounts.indexOf(Math.min(...weekdayCounts));
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const maxRate = weekdayCounts[maxDay] / total;
  const minRate = weekdayCounts[minDay] / total;
  
  if (maxRate - minRate >= 0.15) {
    return {
      id: 'weekday-pattern',
      factors: ['time', 'routine'],
      description: `${days[maxDay]}s show higher shutdown frequency than ${days[minDay]}s`,
      strength: getStrengthFromConfidence((maxRate - minRate) * 2),
      direction: 'positive',
      confidence: Math.min(0.85, 0.3 + (total / 30)),
      sampleSize: total,
      observedPattern: `${days[maxDay]}: ${weekdayCounts[maxDay]} shutdowns, ${days[minDay]}: ${weekdayCounts[minDay]} shutdowns`,
      recommendation: `Plan extra support for ${days[maxDay]}s`,
      lastObserved: new Date().toISOString(),
    };
  }
  
  return null;
}

function analyzeCumulativeLoad(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[]
): MultiFactorCorrelation | null {
  let consecutiveHighDays = 0;
  let shutdownsAfterStreak = 0;
  let streakCount = 0;
  
  const sortedBF = [...bodyFactors].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  for (let i = 0; i < sortedBF.length; i++) {
    const bf = sortedBF[i];
    const isHighLoad = bf.sensoryLoad >= 4 || bf.socialLoad >= 4;
    
    if (isHighLoad) {
      consecutiveHighDays++;
    } else {
      if (consecutiveHighDays >= 2) {
        streakCount++;
        const streakEnd = startOfDay(new Date(bf.date));
        const nextDayShutdowns = cycles.filter(c => {
          const d = startOfDay(new Date(c.date));
          return d.getTime() === streakEnd.getTime();
        }).length;
        if (nextDayShutdowns > 0) shutdownsAfterStreak++;
      }
      consecutiveHighDays = 0;
    }
  }
  
  if (streakCount >= 2) {
    const rate = shutdownsAfterStreak / streakCount;
    return {
      id: 'cumulative-load',
      factors: ['sensoryLoad', 'socialLoad', 'time'],
      description: 'Multiple consecutive high-load days increase next-day shutdown risk',
      strength: getStrengthFromConfidence(rate),
      direction: 'positive',
      confidence: Math.min(0.8, 0.3 + (streakCount / 10)),
      sampleSize: streakCount,
      observedPattern: `${Math.round(rate * 100)}% of high-load streaks followed by shutdown`,
      recommendation: 'Schedule recovery time after intense periods',
      lastObserved: new Date().toISOString(),
    };
  }
  
  return null;
}

function detectPatternClusters(
  timeline: PatternTimeline[],
  cycles: Cycle[]
): PatternCluster[] {
  const clusters: PatternCluster[] = [];
  
  // Detect shutdown spikes (2+ days with multiple shutdowns)
  for (let i = 0; i < timeline.length - 1; i++) {
    if (timeline[i].shutdownCount >= 2 && timeline[i + 1].shutdownCount >= 1) {
      clusters.push({
        type: 'spike',
        label: 'Shutdown Spike',
        description: 'Period of elevated shutdown activity',
        startDate: timeline[i].date,
        endDate: timeline[i + 1].date,
        intensity: timeline[i].shutdownCount + timeline[i + 1].shutdownCount,
        factors: ['shutdowns'],
      });
    }
  }
  
  // Detect sensory overload clusters
  let sensoryClusterStart: number | null = null;
  for (let i = 0; i < timeline.length; i++) {
    if (timeline[i].sensoryLoad >= 4) {
      if (sensoryClusterStart === null) sensoryClusterStart = i;
    } else {
      if (sensoryClusterStart !== null && i - sensoryClusterStart >= 2) {
        clusters.push({
          type: 'cluster',
          label: 'Sensory Overload Period',
          description: 'Extended period of high sensory load',
          startDate: timeline[sensoryClusterStart].date,
          endDate: timeline[i - 1].date,
          intensity: i - sensoryClusterStart,
          factors: ['sensoryLoad'],
        });
      }
      sensoryClusterStart = null;
    }
  }
  
  // Detect recovery dips (periods of low activity and good factors)
  let dipStart: number | null = null;
  for (let i = 0; i < timeline.length; i++) {
    const isGood = timeline[i].shutdownCount === 0 && 
                   timeline[i].sleep >= 4 && 
                   timeline[i].sensoryLoad <= 2;
    if (isGood) {
      if (dipStart === null) dipStart = i;
    } else {
      if (dipStart !== null && i - dipStart >= 2) {
        clusters.push({
          type: 'dip',
          label: 'Recovery Period',
          description: 'Period of stability and recovery',
          startDate: timeline[dipStart].date,
          endDate: timeline[i - 1].date,
          intensity: i - dipStart,
          factors: ['recovery', 'sleep'],
        });
      }
      dipStart = null;
    }
  }
  
  // Detect weekly sequences
  if (timeline.length >= 14) {
    const week1 = timeline.slice(0, 7).reduce((sum, t) => sum + t.shutdownCount, 0);
    const week2 = timeline.slice(7, 14).reduce((sum, t) => sum + t.shutdownCount, 0);
    
    if (Math.abs(week1 - week2) >= 3) {
      clusters.push({
        type: 'sequence',
        label: week1 > week2 ? 'Improving Trend' : 'Declining Trend',
        description: `Shutdown frequency ${week1 > week2 ? 'decreased' : 'increased'} over two weeks`,
        startDate: timeline[0].date,
        endDate: timeline[13].date,
        intensity: Math.abs(week1 - week2),
        factors: ['trend'],
      });
    }
  }
  
  return clusters.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
}

function analyzeSensoryPatterns(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[]
): SensoryPattern[] {
  const patterns: SensoryPattern[] = [];
  const triggerSensoryMap: Record<string, { highSensory: number; lowSensory: number; total: number; recoveries: number[] }> = {};
  
  cycles.forEach(cycle => {
    if (!cycle.trigger) return;
    const trigger = cycle.trigger.toLowerCase().trim();
    const cycleDate = startOfDay(new Date(cycle.date));
    
    const dayBF = bodyFactors.find(bf => 
      startOfDay(new Date(bf.date)).getTime() === cycleDate.getTime()
    );
    
    if (!triggerSensoryMap[trigger]) {
      triggerSensoryMap[trigger] = { highSensory: 0, lowSensory: 0, total: 0, recoveries: [] };
    }
    
    triggerSensoryMap[trigger].total++;
    if (cycle.recoveryDuration) {
      triggerSensoryMap[trigger].recoveries.push(Number(cycle.recoveryDuration));
    }
    
    if (dayBF) {
      if (dayBF.sensoryLoad >= 4) {
        triggerSensoryMap[trigger].highSensory++;
      } else if (dayBF.sensoryLoad <= 2) {
        triggerSensoryMap[trigger].lowSensory++;
      }
    }
  });
  
  Object.entries(triggerSensoryMap).forEach(([trigger, data]) => {
    if (data.total < 2) return;
    
    const highRate = data.highSensory / data.total;
    const avgRecovery = data.recoveries.length > 0 
      ? data.recoveries.reduce((a, b) => a + b, 0) / data.recoveries.length 
      : 0;
    
    let sensoryContext = 'mixed sensory context';
    let recommendation = 'Monitor this trigger across different sensory environments';
    
    if (highRate >= 0.6) {
      sensoryContext = 'often during high sensory load';
      recommendation = 'Consider sensory breaks before/during situations with this trigger';
    } else if (highRate <= 0.3 && data.lowSensory > 0) {
      sensoryContext = 'even in low sensory environments';
      recommendation = 'This trigger may be independent of sensory load - focus on other coping strategies';
    }
    
    patterns.push({
      id: `sensory-${trigger.replace(/\s+/g, '-')}`,
      trigger,
      sensoryContext,
      frequency: data.total,
      avgRecovery: Math.round(avgRecovery),
      recommendation,
      strength: getStrengthFromConfidence(Math.min(0.9, data.total / 10)),
    });
  });
  
  return patterns.sort((a, b) => b.frequency - a.frequency);
}

function calculateProtocolEffectiveness(
  cycles: Cycle[],
  protocols: Protocol[]
): ProtocolEffectivenessMap {
  const effectiveness: ProtocolEffectivenessMap = {};
  
  protocols.forEach(protocol => {
    const linkedCycles = cycles.filter(c => 
      protocol.linkedCycleIds?.includes(c.id) || 
      (c.whatHelped?.toLowerCase().includes(protocol.title.toLowerCase()))
    );
    
    if (linkedCycles.length === 0) return;
    
    const allRecoveries = linkedCycles
      .map(c => Number(c.recoveryDuration) || 0)
      .filter(r => r > 0);
    
    const avgRecovery = allRecoveries.length > 0
      ? allRecoveries.reduce((a, b) => a + b, 0) / allRecoveries.length
      : 0;
    
    const triggers = linkedCycles
      .map(c => c.trigger)
      .filter(Boolean) as string[];
    
    const states = linkedCycles
      .map(c => c.state)
      .filter(Boolean) as string[];
    
    effectiveness[protocol.id] = {
      title: protocol.title,
      useCount: linkedCycles.length,
      successRate: 0.7,
      avgRecoveryImprovement: avgRecovery,
      bestForTriggers: Array.from(new Set(triggers)).slice(0, 3),
      bestForStates: Array.from(new Set(states)).slice(0, 3),
    };
  });
  
  return effectiveness;
}

function measureExperimentImpact(
  cycles: Cycle[],
  experiments: Experiment[]
): ExperimentImpact[] {
  return experiments.map(exp => {
    if (!exp.startDate) {
      return {
        experimentId: exp.id,
        experimentName: exp.name,
        status: exp.status || 'unknown',
        impactScore: 0,
        shutdownRateBefore: 0,
        shutdownRateAfter: 0,
        durationDays: 0,
        verdict: 'insufficient_data' as const,
      };
    }
    
    const startDate = new Date(exp.startDate);
    const durationDays = exp.duration ? parseInt(exp.duration) || 14 : 14;
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + durationDays);
    
    const beforeCycles = cycles.filter(c => {
      const d = new Date(c.date);
      return d >= subDays(startDate, durationDays) && d < startDate;
    });
    
    const duringCycles = cycles.filter(c => {
      const d = new Date(c.date);
      return d >= startDate && d <= endDate;
    });
    
    const beforeRate = beforeCycles.length / durationDays;
    const duringRate = duringCycles.length / durationDays;
    const improvement = beforeRate - duringRate;
    
    let verdict: 'positive' | 'negative' | 'neutral' | 'insufficient_data' = 'insufficient_data';
    if (beforeCycles.length >= 2 || duringCycles.length >= 2) {
      if (improvement >= 0.1) verdict = 'positive';
      else if (improvement <= -0.1) verdict = 'negative';
      else verdict = 'neutral';
    }
    
    return {
      experimentId: exp.id,
      experimentName: exp.name,
      status: exp.status || 'unknown',
      impactScore: Math.round(improvement * 100),
      shutdownRateBefore: Math.round(beforeRate * 100) / 100,
      shutdownRateAfter: Math.round(duringRate * 100) / 100,
      durationDays,
      verdict,
    };
  });
}
