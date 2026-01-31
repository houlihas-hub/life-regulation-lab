import { widgetRegistry, WidgetDefinition } from './widget-registry';
import { 
  StateForecastWidget,
  BodyFactorsWidget,
  CapacityWidget,
  QuickActionsWidget,
  SuggestionsWidget,
  QuickHelpWidget,
  RecentShutdownsWidget,
  ExperimentsWidget,
  WeeklyTrendsWidget,
  ProtocolsWidget,
} from '@/components/widgets';

const WIDGET_DEFINITIONS: WidgetDefinition[] = [
  {
    type: 'state-forecast',
    title: 'State Forecast',
    description: 'Gentle daily prediction based on patterns and body factors',
    icon: 'Sun',
    defaultSize: 'full',
    category: 'daily',
    component: StateForecastWidget,
  },
  {
    type: 'body-factors',
    title: 'Body Factors',
    description: 'Track sleep, food, hydration, sensory and social load',
    icon: 'Activity',
    defaultSize: 'large',
    category: 'daily',
    component: BodyFactorsWidget,
  },
  {
    type: 'capacity',
    title: 'Capacity Meter',
    description: 'Current capacity based on body factors',
    icon: 'Battery',
    defaultSize: 'small',
    category: 'daily',
    component: CapacityWidget,
  },
  {
    type: 'quick-actions',
    title: 'Quick Actions',
    description: 'Shortcuts to log TRACE, RESET, CLEAR cycles',
    icon: 'Zap',
    defaultSize: 'full',
    category: 'tools',
    component: QuickActionsWidget,
  },
  {
    type: 'suggestions',
    title: 'Suggestions',
    description: 'Gentle, pattern-based suggestions for today',
    icon: 'Lightbulb',
    defaultSize: 'full',
    category: 'insights',
    component: SuggestionsWidget,
  },
  {
    type: 'quick-help',
    title: 'What Might Help',
    description: 'Quick protocols and recent RESET actions',
    icon: 'Heart',
    defaultSize: 'full',
    category: 'tools',
    component: QuickHelpWidget,
  },
  {
    type: 'recent-shutdowns',
    title: 'Recent Shutdowns',
    description: 'Your most recent shutdown cycles',
    icon: 'Clock',
    defaultSize: 'medium',
    category: 'tracking',
    component: RecentShutdownsWidget,
  },
  {
    type: 'experiments',
    title: 'Experiments',
    description: 'Active experiments and quick stats',
    icon: 'FlaskConical',
    defaultSize: 'medium',
    category: 'tracking',
    component: ExperimentsWidget,
  },
  {
    type: 'weekly-trends',
    title: 'Weekly Trends',
    description: 'This week at a glance',
    icon: 'TrendingUp',
    defaultSize: 'medium',
    category: 'insights',
    component: WeeklyTrendsWidget,
  },
  {
    type: 'protocols',
    title: 'Protocol Library',
    description: 'Quick access to your protocol collection',
    icon: 'BookMarked',
    defaultSize: 'medium',
    category: 'tools',
    component: ProtocolsWidget,
  },
];

let isRegistered = false;

export function registerAllWidgets() {
  if (isRegistered) return;
  
  WIDGET_DEFINITIONS.forEach(def => {
    widgetRegistry.register(def);
  });
  
  isRegistered = true;
}

export function getAvailableWidgetTypes() {
  return widgetRegistry.getAll();
}

export function getWidgetsByCategory() {
  return {
    daily: widgetRegistry.getByCategory('daily'),
    tracking: widgetRegistry.getByCategory('tracking'),
    insights: widgetRegistry.getByCategory('insights'),
    tools: widgetRegistry.getByCategory('tools'),
  };
}
