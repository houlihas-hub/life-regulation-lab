import { Cycle, Experiment } from "@shared/schema";
import { BodyFactorEntry, Protocol } from "@/hooks/use-data";
import { PatternMemory, getPatternMemory, getTopTriggers, getBestActions, getStrongCorrelations } from "./pattern-memory";

// Helper to convert string strength to numeric value for comparisons
function strengthToNumber(strength: 'strong' | 'moderate' | 'weak'): number {
  switch (strength) {
    case 'strong': return 0.8;
    case 'moderate': return 0.6;
    case 'weak': return 0.3;
  }
}

export interface Suggestion {
  id: string;
  type: 'action' | 'warning' | 'insight' | 'protocol' | 'experiment' | 'om_update';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionLabel?: string;
  actionData?: Record<string, unknown>;
  dismissible: boolean;
  targetSection?: string;
  reason?: string;
}

export interface StateForecast {
  level: 'green' | 'yellow' | 'orange' | 'red';
  label: string;
  description: string;
  factors: string[];
  confidence: 'high' | 'medium' | 'low';
}

export function generateDashboardSuggestions(
  cycles: Cycle[],
  bodyFactors: BodyFactorEntry[],
  protocols: Protocol[],
  memory: PatternMemory
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const today = new Date();
  
  // Check for recent shutdown patterns
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recentCycles = cycles.filter(c => new Date(c.date) >= weekAgo);
  
  if (recentCycles.length >= 3) {
    const topTriggers = getTopTriggers(memory, 1);
    if (topTriggers.length > 0 && topTriggers[0].count >= 3) {
      suggestions.push({
        id: 'recurring-trigger',
        type: 'insight',
        priority: 'medium',
        title: 'Pattern Detected',
        description: `"${topTriggers[0].trigger}" has been a frequent trigger lately. Consider adding protective strategies.`,
        dismissible: true,
      });
    }
  }

  // Suggest effective actions based on pattern memory
  const bestActions = getBestActions(memory, 2);
  if (bestActions.length > 0 && recentCycles.length > 0) {
    suggestions.push({
      id: 'effective-action',
      type: 'action',
      priority: 'low',
      title: 'What Works',
      description: `Based on your patterns, "${bestActions[0].action}" has been effective (${Math.round(bestActions[0].successRate * 100)}% success rate).`,
      dismissible: true,
    });
  }

  // Body factor warnings
  const todayEntry = bodyFactors.find(bf => 
    new Date(bf.date).toDateString() === today.toDateString()
  );
  
  if (todayEntry) {
    const warnings: string[] = [];
    if (todayEntry.sleep <= 2) warnings.push('low sleep');
    if (todayEntry.food <= 2) warnings.push('low food/nutrition');
    if (todayEntry.hydration <= 2) warnings.push('low hydration');
    if (todayEntry.sensoryLoad >= 4) warnings.push('high sensory load');
    if (todayEntry.socialLoad >= 4) warnings.push('high social load');
    
    if (warnings.length >= 2) {
      suggestions.push({
        id: 'body-factor-warning',
        type: 'warning',
        priority: 'high',
        title: 'Elevated Risk',
        description: `Multiple factors today (${warnings.join(', ')}) may increase shutdown risk. Consider preventive measures.`,
        dismissible: true,
      });
    }
  }

  // Suggest protocols based on correlations
  const strongCorrelations = getStrongCorrelations(memory);
  if (strongCorrelations.length > 0 && todayEntry) {
    strongCorrelations.forEach(corr => {
      const currentValue = todayEntry[corr.factor];
      const isRisky = (corr.factor === 'sensoryLoad' || corr.factor === 'socialLoad') 
        ? currentValue >= 4 
        : currentValue <= 2;
      
      if (isRisky && corr.strength === 'strong') {
        const factorLabels: Record<string, string> = {
          sleep: 'sleep quality',
          food: 'nutrition',
          hydration: 'hydration',
          sensoryLoad: 'sensory load',
          socialLoad: 'social load',
        };
        
        suggestions.push({
          id: `correlation-${corr.factor}`,
          type: 'insight',
          priority: 'medium',
          title: 'Body Factor Alert',
          description: `Your ${factorLabels[corr.factor]} often correlates with shutdowns. Consider proactive steps.`,
          dismissible: true,
        });
      }
    });
  }

  return suggestions.slice(0, 3); // Limit to 3 suggestions
}

export function generateTraceSuggestions(
  trigger: string,
  state: string,
  memory: PatternMemory,
  protocols: Protocol[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const triggerLower = trigger.toLowerCase().trim();
  const stateLower = state.toLowerCase().trim();

  // Check if this trigger has been seen before
  const recurringTrigger = memory.recurringTriggers.find(t => 
    t.trigger === triggerLower || t.trigger.includes(triggerLower) || triggerLower.includes(t.trigger)
  );
  
  if (recurringTrigger && recurringTrigger.count >= 2) {
    suggestions.push({
      id: 'known-trigger',
      type: 'insight',
      priority: 'medium',
      title: 'Familiar Pattern',
      description: `You've experienced "${recurringTrigger.trigger}" ${recurringTrigger.count} times before. Average recovery: ${recurringTrigger.avgRecoveryMinutes} minutes.`,
      dismissible: true,
    });
  }

  // Suggest protocols that match the trigger/state
  const matchingProtocols = protocols.filter(p => {
    const tagMatch = p.tags.some(tag => 
      triggerLower.includes(tag.toLowerCase()) || stateLower.includes(tag.toLowerCase())
    );
    const contentMatch = p.content.toLowerCase().includes(triggerLower) || 
                         p.content.toLowerCase().includes(stateLower);
    return tagMatch || contentMatch;
  });

  if (matchingProtocols.length > 0) {
    suggestions.push({
      id: 'matching-protocol',
      type: 'protocol',
      priority: 'high',
      title: 'Suggested Protocol',
      description: `"${matchingProtocols[0].title}" may help with this situation.`,
      actionLabel: 'View Protocol',
      actionData: { protocolId: matchingProtocols[0].id },
      dismissible: true,
    });
  }

  return suggestions;
}

export function generateResetSuggestions(
  trigger: string,
  state: string,
  memory: PatternMemory,
  protocols: Protocol[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const triggerLower = trigger.toLowerCase().trim();

  // Suggest effective actions from memory
  const effectiveForTrigger = memory.effectiveActions.filter(a =>
    a.associatedTriggers.some(t => t.toLowerCase().includes(triggerLower) || triggerLower.includes(t.toLowerCase()))
  );

  if (effectiveForTrigger.length > 0) {
    suggestions.push({
      id: 'effective-for-trigger',
      type: 'action',
      priority: 'high',
      title: 'Previously Effective',
      description: `"${effectiveForTrigger[0].action}" has worked well for similar situations (${Math.round(effectiveForTrigger[0].successRate * 100)}% success).`,
      dismissible: true,
    });
  }

  // Warn about ineffective actions
  const ineffectiveForTrigger = memory.ineffectiveActions.filter(a =>
    a.associatedTriggers.some(t => t.toLowerCase().includes(triggerLower) || triggerLower.includes(t.toLowerCase()))
  );

  if (ineffectiveForTrigger.length > 0) {
    suggestions.push({
      id: 'ineffective-warning',
      type: 'warning',
      priority: 'medium',
      title: 'May Not Help',
      description: `"${ineffectiveForTrigger[0].action}" hasn't been effective for similar situations before.`,
      dismissible: true,
    });
  }

  // Suggest reset protocols
  const resetProtocols = protocols.filter(p => p.category === 'reset');
  if (resetProtocols.length > 0 && suggestions.length < 2) {
    const unused = resetProtocols.filter(p => 
      !effectiveForTrigger.some(e => e.action.includes(p.title.toLowerCase()))
    );
    if (unused.length > 0) {
      suggestions.push({
        id: 'try-protocol',
        type: 'protocol',
        priority: 'low',
        title: 'Try This',
        description: `"${unused[0].title}" - ${unused[0].content.substring(0, 80)}...`,
        actionLabel: 'Use Protocol',
        actionData: { protocolId: unused[0].id },
        dismissible: true,
      });
    }
  }

  return suggestions.slice(0, 3);
}

export function generateStateForecast(
  bodyFactors: BodyFactorEntry[],
  cycles: Cycle[],
  memory: PatternMemory
): StateForecast {
  const today = new Date();
  const todayEntry = bodyFactors.find(bf => 
    new Date(bf.date).toDateString() === today.toDateString()
  );
  
  // Get yesterday's entry
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayEntry = bodyFactors.find(bf => 
    new Date(bf.date).toDateString() === yesterday.toDateString()
  );

  // Count recent shutdowns
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  const recentShutdowns = cycles.filter(c => new Date(c.date) >= threeDaysAgo).length;

  // Calculate risk score
  let riskScore = 0;
  const factors: string[] = [];

  if (todayEntry) {
    if (todayEntry.sleep <= 2) { riskScore += 2; factors.push('low sleep'); }
    else if (todayEntry.sleep <= 3) { riskScore += 1; }
    
    if (todayEntry.food <= 2) { riskScore += 1.5; factors.push('low nutrition'); }
    if (todayEntry.hydration <= 2) { riskScore += 1; factors.push('low hydration'); }
    if (todayEntry.sensoryLoad >= 4) { riskScore += 2; factors.push('high sensory load'); }
    else if (todayEntry.sensoryLoad >= 3) { riskScore += 1; }
    if (todayEntry.socialLoad >= 4) { riskScore += 1.5; factors.push('high social load'); }
  }

  if (yesterdayEntry) {
    if (yesterdayEntry.sleep <= 2) { riskScore += 1; factors.push('poor sleep yesterday'); }
    if (yesterdayEntry.sensoryLoad >= 4) { riskScore += 0.5; }
  }

  if (recentShutdowns >= 2) {
    riskScore += 2;
    factors.push('recent shutdowns');
  } else if (recentShutdowns === 1) {
    riskScore += 1;
  }

  // Use pattern memory for additional insights
  const strongCorrelations = getStrongCorrelations(memory);
  if (strongCorrelations.length > 0 && todayEntry) {
    strongCorrelations.forEach(corr => {
      const value = todayEntry[corr.factor];
      const isRisky = (corr.factor === 'sensoryLoad' || corr.factor === 'socialLoad')
        ? value >= 4
        : value <= 2;
      if (isRisky) {
        riskScore += corr.strength === 'strong' ? 1 : 0.5;
      }
    });
  }

  // Determine forecast level
  let level: 'green' | 'yellow' | 'orange' | 'red';
  let label: string;
  let description: string;
  let confidence: 'high' | 'medium' | 'low' = 'medium';

  if (riskScore <= 1) {
    level = 'green';
    label = 'Steady';
    description = 'Conditions look stable today. Good baseline for activities.';
    if (todayEntry && yesterdayEntry) confidence = 'high';
  } else if (riskScore <= 3) {
    level = 'yellow';
    label = 'Gentle Pace';
    description = 'Some factors may need attention. Consider pacing activities.';
  } else if (riskScore <= 5) {
    level = 'orange';
    label = 'Take Care';
    description = 'Multiple factors suggest being gentle with yourself today.';
  } else {
    level = 'red';
    label = 'Protect Energy';
    description = 'High load detected. Prioritize rest and protective strategies.';
  }

  if (!todayEntry) {
    confidence = 'low';
    description += ' (Log body factors for better accuracy)';
  }

  return {
    level,
    label,
    description,
    factors: factors.slice(0, 4),
    confidence,
  };
}

export function generateOMUpdateSuggestions(
  cycles: Cycle[],
  memory: PatternMemory
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Suggest adding recurring triggers to Operating Manual
  const topTriggers = getTopTriggers(memory, 3);
  topTriggers.forEach(trigger => {
    if (trigger.count >= 2) {
      suggestions.push({
        id: `om-trigger-${trigger.trigger.toLowerCase().replace(/\s+/g, '-')}`,
        type: 'om_update',
        priority: trigger.count >= 4 ? 'high' : 'medium',
        title: 'Recurring Trigger',
        description: `"${trigger.trigger}" - ${trigger.count} occurrences, avg ${trigger.avgRecoveryMinutes} min recovery`,
        targetSection: 'Patterns',
        reason: `This trigger has appeared ${trigger.count} times in your cycles. Recording it may help you anticipate and prepare.`,
        actionLabel: 'Add to OM',
        actionData: { 
          section: 'Patterns', 
          content: `Recurring trigger: ${trigger.trigger} (${trigger.count} occurrences, avg recovery: ${trigger.avgRecoveryMinutes} min)` 
        },
        dismissible: true,
      });
    }
  });

  // Suggest effective actions for Working Rules
  const bestActions = getBestActions(memory, 3);
  bestActions.forEach(action => {
    if (action.useCount >= 2 && action.successRate >= 0.6) {
      suggestions.push({
        id: `om-action-${action.action.toLowerCase().replace(/\s+/g, '-')}`,
        type: 'action',
        priority: action.successRate >= 0.8 ? 'high' : 'medium',
        title: `"${action.action}" works well`,
        description: `${Math.round(action.successRate * 100)}% success rate across ${action.useCount} uses`,
        targetSection: 'Working Rules',
        reason: `This action has proven effective for you. Adding it as a working rule can help during future resets.`,
        actionLabel: 'Add to Working Rules',
        actionData: { 
          action: action.action,
          triggers: action.associatedTriggers,
        },
        dismissible: true,
      });
    }
  });

  // Check for correlations to add to Early Signs
  const correlations = getStrongCorrelations(memory);
  correlations.forEach(corr => {
    const numericStrength = strengthToNumber(corr.strength);
    if (numericStrength >= 0.5) {
      const factorLabel = corr.factor === 'sleep' ? 'poor sleep' 
        : corr.factor === 'hydration' ? 'low hydration'
        : corr.factor === 'sensoryLoad' ? 'high sensory load'
        : corr.factor === 'socialLoad' ? 'high social load'
        : 'body factor changes';
      
      suggestions.push({
        id: `om-corr-${corr.factor}`,
        type: 'warning',
        priority: numericStrength >= 0.7 ? 'high' : 'medium',
        title: `${factorLabel} linked to shutdowns`,
        description: `Strong correlation (${Math.round(numericStrength * 100)}%) between ${factorLabel} and shutdown risk`,
        targetSection: 'Early Signs',
        reason: `Your data shows a clear pattern. Recording this as an early warning sign may help you intervene earlier.`,
        dismissible: true,
      });
    }
  });

  // Check for common states to add to Shutdown Profile
  const stateFreq: Record<string, number> = {};
  cycles.forEach(c => {
    if (c.state) {
      stateFreq[c.state] = (stateFreq[c.state] || 0) + 1;
    }
  });
  
  Object.entries(stateFreq)
    .filter(([_, count]) => count >= 3)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .forEach(([state, count]) => {
      suggestions.push({
        id: `om-state-${state.toLowerCase().replace(/\s+/g, '-')}`,
        type: 'insight',
        priority: 'medium',
        title: `"${state}" is a common state`,
        description: `This internal state appears in ${count} of your cycles`,
        targetSection: 'Shutdown Profile',
        reason: `Recognizing your common shutdown states helps you identify when you're approaching one.`,
        dismissible: true,
      });
    });

  return suggestions.slice(0, 8);
}

export function generateExperimentSuggestions(
  experiments: Experiment[],
  cycles: Cycle[],
  memory: PatternMemory
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Find patterns in completed experiments
  const completed = experiments.filter(e => e.status === 'completed');
  const successful = completed.filter(e => 
    e.results?.toLowerCase().includes('success') || 
    e.results?.toLowerCase().includes('worked') ||
    e.results?.toLowerCase().includes('helped')
  );

  if (successful.length >= 2) {
    suggestions.push({
      id: 'experiment-pattern',
      type: 'insight',
      priority: 'medium',
      title: 'Experiment Success',
      description: `${successful.length} experiments have shown positive results. Consider making them permanent strategies.`,
      dismissible: true,
    });
  }

  // Suggest experiments based on patterns
  const topTriggers = getTopTriggers(memory, 1);
  if (topTriggers.length > 0) {
    const hasExperimentForTrigger = experiments.some(e => 
      e.hypothesis?.toLowerCase().includes(topTriggers[0].trigger)
    );
    
    if (!hasExperimentForTrigger && topTriggers[0].count >= 3) {
      suggestions.push({
        id: 'suggest-experiment',
        type: 'experiment',
        priority: 'low',
        title: 'Try an Experiment?',
        description: `"${topTriggers[0].trigger}" keeps appearing. Consider experimenting with prevention strategies.`,
        actionLabel: 'Create Experiment',
        actionData: { trigger: topTriggers[0].trigger },
        dismissible: true,
      });
    }
  }

  return suggestions;
}
