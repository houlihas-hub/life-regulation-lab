import { useLocalStorage } from "./use-local-storage";
import { 
  WidgetConfig, 
  WidgetSize, 
  DEFAULT_DASHBOARD_CONFIG,
  generateWidgetId 
} from "@/lib/widget-registry";
import { useCallback } from "react";

const STORAGE_KEY = "life-lab-dashboard-config";

export function useDashboardConfig() {
  const [widgets, setWidgets] = useLocalStorage<WidgetConfig[]>(STORAGE_KEY, DEFAULT_DASHBOARD_CONFIG);

  const addWidget = useCallback((type: string, size: WidgetSize = 'medium') => {
    const newWidget: WidgetConfig = {
      id: generateWidgetId(),
      type,
      size,
      order: widgets.length,
      visible: true,
    };
    setWidgets(prev => [...prev, newWidget]);
    return newWidget.id;
  }, [widgets.length, setWidgets]);

  const removeWidget = useCallback((id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
  }, [setWidgets]);

  const updateWidget = useCallback((id: string, updates: Partial<WidgetConfig>) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  }, [setWidgets]);

  const resizeWidget = useCallback((id: string, size: WidgetSize) => {
    updateWidget(id, { size });
  }, [updateWidget]);

  const toggleVisibility = useCallback((id: string) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  }, [setWidgets]);

  const reorderWidgets = useCallback((newOrder: WidgetConfig[]) => {
    setWidgets(newOrder.map((w, idx) => ({ ...w, order: idx })));
  }, [setWidgets]);

  const moveWidget = useCallback((id: string, direction: 'up' | 'down') => {
    const sortedWidgets = [...widgets].sort((a, b) => a.order - b.order);
    const currentIndex = sortedWidgets.findIndex(w => w.id === id);
    
    if (currentIndex === -1) return;
    if (direction === 'up' && currentIndex === 0) return;
    if (direction === 'down' && currentIndex === sortedWidgets.length - 1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const reordered = [...sortedWidgets];
    [reordered[currentIndex], reordered[newIndex]] = [reordered[newIndex], reordered[currentIndex]];
    
    reorderWidgets(reordered);
  }, [widgets, reorderWidgets]);

  const resetToDefault = useCallback(() => {
    setWidgets(DEFAULT_DASHBOARD_CONFIG);
  }, [setWidgets]);

  const getVisibleWidgets = useCallback(() => {
    return widgets
      .filter(w => w.visible)
      .sort((a, b) => a.order - b.order);
  }, [widgets]);

  const getAllWidgets = useCallback(() => {
    return [...widgets].sort((a, b) => a.order - b.order);
  }, [widgets]);

  const hasWidget = useCallback((type: string) => {
    return widgets.some(w => w.type === type && w.visible);
  }, [widgets]);

  return {
    widgets,
    addWidget,
    removeWidget,
    updateWidget,
    resizeWidget,
    toggleVisibility,
    reorderWidgets,
    moveWidget,
    resetToDefault,
    getVisibleWidgets,
    getAllWidgets,
    hasWidget,
  };
}
