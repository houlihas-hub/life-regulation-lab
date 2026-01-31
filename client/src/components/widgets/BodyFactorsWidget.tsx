import { useState, useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Moon, Utensils, Droplets, Ear, Users } from "lucide-react";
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

export function BodyFactorsWidget({ config, onRemove, onResize, compact }: WidgetProps) {
  const { getTodayEntry, getOrCreateTodayEntry, updateEntry } = useBodyFactors();
  const [bodyFactors, setBodyFactors] = useState(DEFAULT_BODY_FACTORS);
  const [todayEntryId, setTodayEntryId] = useState<string | null>(null);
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
      setTodayEntryId(existing.id);
    } else {
      const newId = getOrCreateTodayEntry(DEFAULT_BODY_FACTORS);
      setTodayEntryId(newId);
    }
  }, []);

  useEffect(() => {
    if (!todayEntryId || !initialized.current) return;
    const timeout = setTimeout(() => {
      updateEntry(todayEntryId, bodyFactors);
    }, 500);
    return () => clearTimeout(timeout);
  }, [bodyFactors, todayEntryId]);

  const factors = [
    { key: 'sleep', label: 'Sleep Quality', icon: <Moon className="w-4 h-4 text-indigo-500" /> },
    { key: 'food', label: 'Food Intake', icon: <Utensils className="w-4 h-4 text-amber-500" /> },
    { key: 'hydration', label: 'Hydration', icon: <Droplets className="w-4 h-4 text-blue-500" /> },
    { key: 'sensoryLoad', label: 'Sensory Load', icon: <Ear className="w-4 h-4 text-rose-500" /> },
    { key: 'socialLoad', label: 'Social Load', icon: <Users className="w-4 h-4 text-purple-500" /> },
  ];

  return (
    <WidgetWrapper
      title="Body Factors"
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {factors.map(({ key, label, icon }) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm">
                {icon}
                {label}
              </Label>
              <span className="text-sm font-medium text-muted-foreground" data-testid={`widget-${key}-value`}>
                {bodyFactors[key as keyof typeof bodyFactors]}/5
              </span>
            </div>
            <Slider
              value={[bodyFactors[key as keyof typeof bodyFactors]]}
              onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, [key]: v }))}
              min={1}
              max={5}
              step={1}
              className="py-1"
              data-testid={`widget-slider-${key}`}
            />
          </div>
        ))}
      </div>
    </WidgetWrapper>
  );
}
