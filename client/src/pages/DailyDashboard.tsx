import { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "wouter";
import { useBodyFactors, useCycles, useProtocols, useAdaptiveSuggestions } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { 
  Activity, 
  BookOpen, 
  Zap, 
  RotateCcw, 
  CheckCircle,
  Moon,
  Utensils,
  Droplets,
  Ear,
  Users,
  Battery,
  Sun,
  Cloud,
  CloudRain,
  AlertTriangle,
  Lightbulb,
  X
} from "lucide-react";

const DEFAULT_BODY_FACTORS = {
  sleep: 3,
  food: 3,
  hydration: 3,
  sensoryLoad: 3,
  socialLoad: 3,
};

export default function DailyDashboard() {
  const { getTodayEntry, getOrCreateTodayEntry, updateEntry } = useBodyFactors();
  const { cycles } = useCycles();
  const { getByCategory } = useProtocols();
  const { getDashboardSuggestions, getStateForecast } = useAdaptiveSuggestions();

  const [bodyFactors, setBodyFactors] = useState(DEFAULT_BODY_FACTORS);
  const [todayEntryId, setTodayEntryId] = useState<string | null>(null);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);
  const initialized = useRef(false);

  // Get state forecast and suggestions
  // Use JSON.stringify to detect actual data changes, not just length
  const cyclesKey = useMemo(() => JSON.stringify(cycles.map(c => ({ id: c.id, date: c.date, trigger: c.trigger }))), [cycles]);
  
  const forecast = useMemo(() => getStateForecast(), [cyclesKey, bodyFactors]);
  const suggestions = useMemo(() => 
    getDashboardSuggestions().filter(s => !dismissedSuggestions.includes(s.id)),
    [cyclesKey, bodyFactors, dismissedSuggestions]
  );

  const dismissSuggestion = (id: string) => {
    setDismissedSuggestions(prev => [...prev, id]);
  };

  const getForecastIcon = () => {
    switch (forecast.level) {
      case 'green': return <Sun className="w-6 h-6 text-green-500" />;
      case 'yellow': return <Cloud className="w-6 h-6 text-amber-500" />;
      case 'orange': return <Cloud className="w-6 h-6 text-orange-500" />;
      case 'red': return <CloudRain className="w-6 h-6 text-red-500" />;
    }
  };

  const getForecastColor = () => {
    switch (forecast.level) {
      case 'green': return 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800';
      case 'yellow': return 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800';
      case 'orange': return 'bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800';
      case 'red': return 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800';
    }
  };

  // Initialize: Load today's entry or create one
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

  // Autosave body factors when they change (after initialization)
  useEffect(() => {
    if (!todayEntryId || !initialized.current) return;
    
    const timeout = setTimeout(() => {
      updateEntry(todayEntryId, bodyFactors);
    }, 500);
    return () => clearTimeout(timeout);
  }, [bodyFactors, todayEntryId]);

  // Calculate capacity estimate based on body factors
  const capacityScore = Math.round(
    ((bodyFactors.sleep + bodyFactors.food + bodyFactors.hydration + 
      (6 - bodyFactors.sensoryLoad) + (6 - bodyFactors.socialLoad)) / 25) * 100
  );

  // Get recent RESET actions that helped
  const recentResets = cycles
    .filter(c => c.whatHelped)
    .slice(0, 5)
    .map(c => c.whatHelped);

  // Get quick protocols
  const resetProtocols = getByCategory('reset').slice(0, 3);

  const getCapacityColor = () => {
    if (capacityScore >= 70) return "text-green-600 dark:text-green-400";
    if (capacityScore >= 40) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getCapacityLabel = () => {
    if (capacityScore >= 70) return "Good Capacity";
    if (capacityScore >= 40) return "Moderate Capacity";
    return "Low Capacity";
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      {/* Header with Date */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">How Are You Today?</h1>
          <p className="text-lg text-muted-foreground mt-1" data-testid="text-today-date">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/manual">
            <Button variant="outline" className="gap-2" data-testid="button-go-manual">
              <BookOpen className="w-4 h-4" />
              My Guide
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Log Buttons */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/cycle/new?step=trace">
              <Button variant="outline" className="gap-2" data-testid="button-quick-trace">
                <Zap className="w-4 h-4" />
                Log TRACE
              </Button>
            </Link>
            <Link href="/cycle/new?step=reset">
              <Button variant="outline" className="gap-2" data-testid="button-quick-reset">
                <RotateCcw className="w-4 h-4" />
                Log RESET
              </Button>
            </Link>
            <Link href="/cycle/new?step=clear">
              <Button variant="outline" className="gap-2" data-testid="button-quick-clear">
                <CheckCircle className="w-4 h-4" />
                Log CLEAR
              </Button>
            </Link>
            <Link href="/cycle/new">
              <Button className="gap-2" data-testid="button-full-cycle">
                Full Cycle Log
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* State Forecast - Gentle daily prediction */}
      <Card className={`border transition-colors duration-300 ${getForecastColor()}`}>
        <CardContent className="p-4 md:p-6">
          <div className="flex items-start gap-4">
            <div className="shrink-0 p-2 rounded-full bg-background/50">
              {getForecastIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-lg" data-testid="text-forecast-label">{forecast.label}</h3>
                <Badge variant="secondary" className="text-xs">
                  {forecast.confidence} confidence
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-forecast-description">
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
        </CardContent>
      </Card>

      {/* Adaptive Suggestions - Subtle, dismissible */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            Gentle Suggestions
          </h3>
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
                <CardContent className="p-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6 opacity-50 hover:opacity-100"
                    onClick={() => dismissSuggestion(suggestion.id)}
                    data-testid={`button-dismiss-${suggestion.id}`}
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
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Body Factor Sliders */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Body Factors</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sleep */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Moon className="w-4 h-4 text-indigo-500" />
                    Sleep Quality
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-sleep-value">{bodyFactors.sleep}/5</span>
                </div>
                <Slider
                  value={[bodyFactors.sleep]}
                  onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, sleep: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="py-2"
                  data-testid="slider-sleep"
                />
              </div>

              {/* Food */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-500" />
                    Food Intake
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-food-value">{bodyFactors.food}/5</span>
                </div>
                <Slider
                  value={[bodyFactors.food]}
                  onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, food: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="py-2"
                  data-testid="slider-food"
                />
              </div>

              {/* Hydration */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    Hydration
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-hydration-value">{bodyFactors.hydration}/5</span>
                </div>
                <Slider
                  value={[bodyFactors.hydration]}
                  onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, hydration: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="py-2"
                  data-testid="slider-hydration"
                />
              </div>

              {/* Sensory Load */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Ear className="w-4 h-4 text-rose-500" />
                    Sensory Load
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-sensory-value">{bodyFactors.sensoryLoad}/5</span>
                </div>
                <Slider
                  value={[bodyFactors.sensoryLoad]}
                  onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, sensoryLoad: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="py-2"
                  data-testid="slider-sensory"
                />
              </div>

              {/* Social Load */}
              <div className="space-y-3 md:col-span-2">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-500" />
                    Social Load
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-social-value">{bodyFactors.socialLoad}/5</span>
                </div>
                <Slider
                  value={[bodyFactors.socialLoad]}
                  onValueChange={([v]) => setBodyFactors(prev => ({ ...prev, socialLoad: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="py-2"
                  data-testid="slider-social"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Capacity Indicator */}
        <Card className="flex flex-col justify-center items-center p-6">
          <Battery className={`w-12 h-12 mb-4 ${getCapacityColor()}`} />
          <div className={`text-5xl font-bold ${getCapacityColor()}`} data-testid="text-capacity-score">{capacityScore}%</div>
          <p className={`text-lg font-medium mt-2 ${getCapacityColor()}`} data-testid="text-capacity-label">{getCapacityLabel()}</p>
          <p className="text-sm text-muted-foreground mt-2 text-center">
            Based on today's body factors
          </p>
        </Card>
      </div>

      {/* What I Need Right Now */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What Might Help Right Now</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* From Protocols */}
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Protocols</h4>
              <div className="space-y-2">
                {resetProtocols.length > 0 ? resetProtocols.map(p => (
                  <div key={p.id} className="p-3 bg-secondary/30 rounded-lg" data-testid={`protocol-item-${p.id}`}>
                    <div className="font-medium text-sm">{p.title}</div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.content}</p>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground">No protocols saved yet.</p>
                )}
              </div>
              <Link href="/protocols">
                <Button variant="ghost" size="sm" className="mt-2 text-primary" data-testid="link-view-protocols">View all protocols</Button>
              </Link>
            </div>

            {/* From Recent Resets */}
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recent RESET Actions</h4>
              <div className="flex flex-wrap gap-2">
                {recentResets.length > 0 ? recentResets.map((r, i) => (
                  <Badge key={i} variant="secondary" className="text-xs py-1" data-testid={`reset-action-${i}`}>
                    {r}
                  </Badge>
                )) : (
                  <p className="text-sm text-muted-foreground">No RESET actions logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground pt-4 pb-8">
        <p>
          This is a self-coaching and awareness tool. It is not intended for diagnosis or clinical treatment.
        </p>
      </div>
    </div>
  );
}
