import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, AlertTriangle, X } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useCycles, useBodyFactors, useAdaptiveSuggestions } from "@/hooks/use-data";

export function SuggestionsWidget({ config, onRemove, onResize }: WidgetProps) {
  const { cycles } = useCycles();
  const { getTodayEntry } = useBodyFactors();
  const { getDashboardSuggestions } = useAdaptiveSuggestions();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const todayEntry = getTodayEntry();
  const bodyFactors = todayEntry || { sleep: 3, food: 3, hydration: 3, sensoryLoad: 3, socialLoad: 3 };

  const cyclesKey = useMemo(() => JSON.stringify(cycles.map(c => ({ id: c.id, date: c.date }))), [cycles]);
  
  const suggestions = useMemo(() => 
    getDashboardSuggestions().filter(s => !dismissedIds.includes(s.id)).slice(0, 3),
    [cyclesKey, bodyFactors, dismissedIds]
  );

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <WidgetWrapper
      title="Gentle Suggestions"
      icon={<Lightbulb className="w-4 h-4 text-primary" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {suggestions.map(suggestion => (
          <Card 
            key={suggestion.id} 
            className={`relative transition-all duration-200 ${
              suggestion.priority === 'high' 
                ? 'border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20' 
                : 'border-border/50'
            }`}
          >
            <CardContent className="p-3">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-50 hover:opacity-100"
                onClick={() => setDismissedIds(prev => [...prev, suggestion.id])}
                data-testid={`widget-dismiss-${suggestion.id}`}
              >
                <X className="w-3 h-3" />
              </Button>
              <div className="pr-6">
                <div className="flex items-center gap-2 mb-1">
                  {suggestion.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                  {suggestion.type === 'insight' && <Lightbulb className="w-4 h-4 text-primary" />}
                  <span className="text-sm font-medium">{suggestion.title}</span>
                </div>
                <p className="text-xs text-muted-foreground">{suggestion.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </WidgetWrapper>
  );
}
