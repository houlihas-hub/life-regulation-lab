import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Sun, Cloud, CloudRain, AlertTriangle } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useCycles, useBodyFactors, useAdaptiveSuggestions } from "@/hooks/use-data";

export function StateForecastWidget({ config, onRemove, onResize }: WidgetProps) {
  const { cycles } = useCycles();
  const { getTodayEntry } = useBodyFactors();
  const { getStateForecast } = useAdaptiveSuggestions();

  const todayEntry = getTodayEntry();
  const bodyFactors = todayEntry || {
    sleep: 3, food: 3, hydration: 3, sensoryLoad: 3, socialLoad: 3
  };

  const cyclesKey = useMemo(() => JSON.stringify(cycles.map(c => ({ id: c.id, date: c.date }))), [cycles]);
  const forecast = useMemo(() => getStateForecast(), [cyclesKey, bodyFactors]);

  const getForecastIcon = () => {
    switch (forecast.level) {
      case 'green': return <Sun className="w-6 h-6 text-green-500" />;
      case 'yellow': return <Cloud className="w-6 h-6 text-amber-500" />;
      case 'orange': return <AlertTriangle className="w-6 h-6 text-orange-500" />;
      case 'red': return <CloudRain className="w-6 h-6 text-red-500" />;
    }
  };

  const getForecastBg = () => {
    switch (forecast.level) {
      case 'green': return 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800';
      case 'yellow': return 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800';
      case 'orange': return 'bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800';
      case 'red': return 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800';
    }
  };

  return (
    <WidgetWrapper
      title="Today's Forecast"
      icon={getForecastIcon()}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      className={`border ${getForecastBg()}`}
      showControls={!!onRemove || !!onResize}
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-lg" data-testid="widget-forecast-label">{forecast.label}</h3>
            <Badge variant="secondary" className="text-xs">
              {forecast.confidence} confidence
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1" data-testid="widget-forecast-description">
            {forecast.description}
          </p>
          {forecast.factors.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {forecast.factors.map((factor, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {factor}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </WidgetWrapper>
  );
}
