import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useCapacityEstimates, CapacityEstimate } from "@/hooks/use-data";
import { Battery, Zap, Brain, Heart, Check, RefreshCw } from "lucide-react";

interface CapacityEstimatorProps {
  onComplete?: (estimate: CapacityEstimate) => void;
  compact?: boolean;
}

const CAPACITY_LABELS = {
  1: "Very Low",
  2: "Low", 
  3: "Moderate",
  4: "Good",
  5: "High"
};

const CAPACITY_COLORS = {
  1: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  2: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  3: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  4: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  5: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
};

export function CapacityEstimator({ onComplete, compact = false }: CapacityEstimatorProps) {
  const { addEstimate, getLatestEstimate } = useCapacityEstimates();
  const latestEstimate = getLatestEstimate();
  
  const [energy, setEnergy] = useState(latestEstimate?.energy || 3);
  const [sensoryLoad, setSensoryLoad] = useState(latestEstimate?.sensoryLoad || 3);
  const [cognitiveBandwidth, setCognitiveBandwidth] = useState(latestEstimate?.cognitiveBandwidth || 3);
  const [emotionalCapacity, setEmotionalCapacity] = useState(latestEstimate?.emotionalCapacity || 3);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  const overallCapacity = (energy + (6 - sensoryLoad) + cognitiveBandwidth + emotionalCapacity) / 4;
  const overallLabel = CAPACITY_LABELS[Math.round(overallCapacity) as keyof typeof CAPACITY_LABELS];
  const overallColor = CAPACITY_COLORS[Math.round(overallCapacity) as keyof typeof CAPACITY_COLORS];

  const handleSave = () => {
    const now = new Date();
    const estimate = addEstimate({
      date: now,
      time: now.toTimeString().slice(0, 5),
      energy,
      sensoryLoad,
      cognitiveBandwidth,
      emotionalCapacity,
      notes: notes || undefined
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    if (onComplete) {
      onComplete(estimate);
    }
  };

  const handleReset = () => {
    setEnergy(3);
    setSensoryLoad(3);
    setCognitiveBandwidth(3);
    setEmotionalCapacity(3);
    setNotes("");
    setSaved(false);
  };

  if (compact) {
    return (
      <Card className="border-blue-200 dark:border-blue-800">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium">Quick Capacity Check</span>
            </div>
            <Badge className={overallColor}>{overallLabel}</Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Zap className="w-3 h-3" /> Energy
              </div>
              <Slider
                value={[energy]}
                onValueChange={([v]) => setEnergy(v)}
                min={1}
                max={5}
                step={1}
                className="w-full"
                data-testid="slider-energy"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Brain className="w-3 h-3" /> Focus
              </div>
              <Slider
                value={[cognitiveBandwidth]}
                onValueChange={([v]) => setCognitiveBandwidth(v)}
                min={1}
                max={5}
                step={1}
                className="w-full"
                data-testid="slider-cognitive"
              />
            </div>
          </div>

          <Button 
            size="sm" 
            onClick={handleSave}
            disabled={saved}
            className="w-full"
            data-testid="button-save-capacity-quick"
          >
            {saved ? <><Check className="w-3 h-3 mr-1" /> Saved</> : "Save Check-in"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Battery className="w-5 h-5 text-blue-600" />
          Capacity Check-in
        </CardTitle>
        <CardDescription>
          Gauge your current energy, sensory load, cognitive bandwidth, and emotional capacity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
          <div>
            <p className="text-sm text-muted-foreground">Current Capacity</p>
            <p className="text-2xl font-semibold">{overallCapacity.toFixed(1)} / 5</p>
          </div>
          <Badge className={`text-lg px-3 py-1 ${overallColor}`}>{overallLabel}</Badge>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-600" />
                <span className="text-sm font-medium">Energy Level</span>
              </div>
              <Badge variant="outline">{CAPACITY_LABELS[energy as keyof typeof CAPACITY_LABELS]}</Badge>
            </div>
            <Slider
              value={[energy]}
              onValueChange={([v]) => setEnergy(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
              data-testid="slider-energy-full"
            />
            <p className="text-xs text-muted-foreground">How much physical and mental energy do you have right now?</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-purple-500 flex items-center justify-center">
                  <span className="text-white text-xs">~</span>
                </div>
                <span className="text-sm font-medium">Sensory Load</span>
              </div>
              <Badge variant="outline">{CAPACITY_LABELS[6 - sensoryLoad as keyof typeof CAPACITY_LABELS]}</Badge>
            </div>
            <Slider
              value={[sensoryLoad]}
              onValueChange={([v]) => setSensoryLoad(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
              data-testid="slider-sensory"
            />
            <p className="text-xs text-muted-foreground">How much sensory input are you experiencing? (1 = minimal, 5 = overloaded)</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium">Cognitive Bandwidth</span>
              </div>
              <Badge variant="outline">{CAPACITY_LABELS[cognitiveBandwidth as keyof typeof CAPACITY_LABELS]}</Badge>
            </div>
            <Slider
              value={[cognitiveBandwidth]}
              onValueChange={([v]) => setCognitiveBandwidth(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
              data-testid="slider-cognitive-full"
            />
            <p className="text-xs text-muted-foreground">How much capacity do you have for thinking, planning, and decision-making?</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-600" />
                <span className="text-sm font-medium">Emotional Capacity</span>
              </div>
              <Badge variant="outline">{CAPACITY_LABELS[emotionalCapacity as keyof typeof CAPACITY_LABELS]}</Badge>
            </div>
            <Slider
              value={[emotionalCapacity]}
              onValueChange={([v]) => setEmotionalCapacity(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
              data-testid="slider-emotional"
            />
            <p className="text-xs text-muted-foreground">How much emotional bandwidth do you have for interactions and feelings?</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Notes (optional)</label>
          <Textarea
            placeholder="Anything else affecting your capacity right now?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none"
            rows={2}
            data-testid="input-capacity-notes"
          />
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={handleSave}
            disabled={saved}
            className="flex-1"
            data-testid="button-save-capacity"
          >
            {saved ? <><Check className="w-4 h-4 mr-2" /> Saved!</> : "Save Check-in"}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleReset}
            data-testid="button-reset-capacity"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {latestEstimate && (
          <p className="text-xs text-muted-foreground text-center">
            Last check-in: {latestEstimate.time} today (Capacity: {latestEstimate.overallCapacity}/5)
          </p>
        )}
      </CardContent>
    </Card>
  );
}