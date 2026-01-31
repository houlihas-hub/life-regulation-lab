import { useState, useEffect, useRef } from "react";
import { Battery, BatteryLow, BatteryMedium, BatteryFull } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useBodyFactors } from "@/hooks/use-data";

const DEFAULT_BODY_FACTORS = {
  sleep: 3,
  food: 3,
  hydration: 3,
  sensoryLoad: 3,
  socialLoad: 3,
};

export function CapacityWidget({ config, onRemove, onResize }: WidgetProps) {
  const { getTodayEntry } = useBodyFactors();
  const [bodyFactors, setBodyFactors] = useState(DEFAULT_BODY_FACTORS);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const existing = getTodayEntry();
    if (existing) {
      setBodyFactors({
        sleep: existing.sleep,
        food: existing.food,
        hydration: existing.hydration,
        sensoryLoad: existing.sensoryLoad,
        socialLoad: existing.socialLoad,
      });
    }
  }, []);

  useEffect(() => {
    const existing = getTodayEntry();
    if (existing) {
      setBodyFactors({
        sleep: existing.sleep,
        food: existing.food,
        hydration: existing.hydration,
        sensoryLoad: existing.sensoryLoad,
        socialLoad: existing.socialLoad,
      });
    }
  }, [getTodayEntry]);

  const capacityScore = Math.round(
    ((bodyFactors.sleep + bodyFactors.food + bodyFactors.hydration + 
      (6 - bodyFactors.sensoryLoad) + (6 - bodyFactors.socialLoad)) / 25) * 100
  );

  const getCapacityColor = () => {
    if (capacityScore >= 70) return "text-green-600 dark:text-green-400";
    if (capacityScore >= 40) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getCapacityLabel = () => {
    if (capacityScore >= 70) return "Good Capacity";
    if (capacityScore >= 40) return "Moderate";
    return "Low Capacity";
  };

  const getCapacityIcon = () => {
    if (capacityScore >= 70) return <BatteryFull className={`w-10 h-10 ${getCapacityColor()}`} />;
    if (capacityScore >= 40) return <BatteryMedium className={`w-10 h-10 ${getCapacityColor()}`} />;
    return <BatteryLow className={`w-10 h-10 ${getCapacityColor()}`} />;
  };

  return (
    <WidgetWrapper
      title="Capacity"
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="flex flex-col items-center justify-center py-2">
        {getCapacityIcon()}
        <div className={`text-4xl font-bold mt-2 ${getCapacityColor()}`} data-testid="widget-capacity-score">
          {capacityScore}%
        </div>
        <p className={`text-sm font-medium ${getCapacityColor()}`} data-testid="widget-capacity-label">
          {getCapacityLabel()}
        </p>
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Based on today's factors
        </p>
      </div>
    </WidgetWrapper>
  );
}
