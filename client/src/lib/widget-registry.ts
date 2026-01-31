import { ComponentType } from 'react';

// ============================================
// WIDGET SYSTEM TYPES
// ============================================

export type WidgetSize = 'small' | 'medium' | 'large' | 'full';

export interface WidgetConfig {
  id: string;
  type: string;
  size: WidgetSize;
  order: number;
  visible: boolean;
  settings?: Record<string, unknown>;
}

export interface WidgetDefinition {
  type: string;
  title: string;
  description: string;
  icon: string;
  defaultSize: WidgetSize;
  minSize?: WidgetSize;
  maxSize?: WidgetSize;
  category: 'daily' | 'tracking' | 'insights' | 'tools';
  component: ComponentType<WidgetProps>;
}

export interface WidgetProps {
  config: WidgetConfig;
  onRemove?: () => void;
  onResize?: (size: WidgetSize) => void;
  compact?: boolean;
}

// ============================================
// WIDGET REGISTRY
// ============================================

class WidgetRegistry {
  private widgets: Map<string, WidgetDefinition> = new Map();

  register(definition: WidgetDefinition): void {
    this.widgets.set(definition.type, definition);
  }

  unregister(type: string): void {
    this.widgets.delete(type);
  }

  get(type: string): WidgetDefinition | undefined {
    return this.widgets.get(type);
  }

  getAll(): WidgetDefinition[] {
    return Array.from(this.widgets.values());
  }

  getByCategory(category: WidgetDefinition['category']): WidgetDefinition[] {
    return this.getAll().filter(w => w.category === category);
  }

  isRegistered(type: string): boolean {
    return this.widgets.has(type);
  }
}

// Singleton instance
export const widgetRegistry = new WidgetRegistry();

// ============================================
// DEFAULT DASHBOARD LAYOUTS
// ============================================

export const DEFAULT_DASHBOARD_CONFIG: WidgetConfig[] = [
  { id: 'w1', type: 'state-forecast', size: 'full', order: 0, visible: true },
  { id: 'w2', type: 'quick-actions', size: 'full', order: 1, visible: true },
  { id: 'w3', type: 'body-factors', size: 'large', order: 2, visible: true },
  { id: 'w4', type: 'capacity', size: 'small', order: 3, visible: true },
  { id: 'w5', type: 'suggestions', size: 'full', order: 4, visible: true },
  { id: 'w6', type: 'quick-help', size: 'full', order: 5, visible: true },
];

export const MINIMAL_DASHBOARD_CONFIG: WidgetConfig[] = [
  { id: 'w1', type: 'state-forecast', size: 'full', order: 0, visible: true },
  { id: 'w2', type: 'capacity', size: 'medium', order: 1, visible: true },
  { id: 'w3', type: 'quick-actions', size: 'full', order: 2, visible: true },
];

// ============================================
// SIZE UTILITIES
// ============================================

export function getWidgetGridClass(size: WidgetSize): string {
  switch (size) {
    case 'small':
      return 'col-span-1';
    case 'medium':
      return 'col-span-1 md:col-span-2';
    case 'large':
      return 'col-span-1 md:col-span-2 lg:col-span-3';
    case 'full':
      return 'col-span-full';
    default:
      return 'col-span-1';
  }
}

export function getSizeOptions(): { value: WidgetSize; label: string }[] {
  return [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
    { value: 'full', label: 'Full Width' },
  ];
}

// ============================================
// WIDGET ID GENERATION
// ============================================

let widgetIdCounter = 0;

export function generateWidgetId(): string {
  widgetIdCounter++;
  return `widget-${Date.now()}-${widgetIdCounter}`;
}
