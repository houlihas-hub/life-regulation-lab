import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRoutines, useCapacityEstimates, useContexts, Routine, RhythmPhase } from "@/hooks/use-data";
import { useBodyFactors } from "@/hooks/use-data";
import { CapacityEstimator } from "@/components/CapacityEstimator";
import { 
  Sun, Sunset, Moon, Shield, Waves, 
  Clock, Play, CheckCircle2, Battery, 
  ChevronRight, Sparkles, AlertTriangle,
  Timer, Link2, MapPin
} from "lucide-react";
import { ContextSelector, ContextBadge } from "@/components/ContextSelector";
import { Link } from "wouter";

const PHASE_CONFIG: Record<RhythmPhase, { icon: typeof Sun; label: string; color: string }> = {
  'morning': { icon: Sun, label: 'Morning', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' },
  'mid-day': { icon: Sunset, label: 'Mid-Day', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
  'evening': { icon: Moon, label: 'Evening', color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30' },
  'shutdown-safe': { icon: Shield, label: 'Shutdown-Safe', color: 'text-red-600 bg-red-100 dark:bg-red-900/30' },
  'sensory-safe': { icon: Waves, label: 'Sensory-Safe', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
};

const CAPACITY_LABELS: Record<number, string> = {
  1: "Very Low",
  2: "Low", 
  3: "Moderate",
  4: "Good",
  5: "High"
};

function getCurrentPhase(): RhythmPhase {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'mid-day';
  return 'evening';
}

export default function RhythmDashboard() {
  const { routines, getSuggestedRoutines, toggleActive, getActiveRoutines } = useRoutines();
  const { getLatestEstimate, getAverageCapacity } = useCapacityEstimates();
  const { getTodayEntry } = useBodyFactors();
  const { activeContext } = useContexts();
  
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [showEstimator, setShowEstimator] = useState(false);

  const currentPhase = getCurrentPhase();
  const phaseConfig = PHASE_CONFIG[currentPhase];
  const PhaseIcon = phaseConfig.icon;

  const latestCapacity = getLatestEstimate();
  const avgCapacity = getAverageCapacity(7);
  const todayBodyFactors = getTodayEntry();
  const suggestedRoutines = getSuggestedRoutines(latestCapacity?.overallCapacity);
  const activeRoutines = getActiveRoutines();

  // Context-aware routine filtering
  // Get hidden routine IDs from active context (if any)
  const hiddenRoutineIds = activeContext?.overlay?.hiddenRoutineIds || [];
  
  // Filter out hidden routines from suggestions
  const filteredSuggestedRoutines = suggestedRoutines.filter(
    r => !hiddenRoutineIds.includes(r.id)
  );
  
  const contextRoutines = activeContext
    ? routines.filter(r => 
        (activeContext.defaultRoutineIds.includes(r.id) || 
        activeContext.overlay.prioritizedRoutineIds.includes(r.id)) &&
        !hiddenRoutineIds.includes(r.id) // Also exclude hidden from context routines
      ).filter(r => !filteredSuggestedRoutines.find(sr => sr.id === r.id)) // Exclude already suggested
    : [];

  const getSensoryContext = () => {
    if (!todayBodyFactors) return null;
    if (todayBodyFactors.sensoryLoad >= 4) return { level: 'high', label: 'High Sensory Load', color: 'text-red-600' };
    if (todayBodyFactors.sensoryLoad >= 3) return { level: 'moderate', label: 'Moderate Sensory', color: 'text-yellow-600' };
    return { level: 'low', label: 'Low Sensory', color: 'text-green-600' };
  };

  const sensoryContext = getSensoryContext();

  const handleStartRoutine = (routine: Routine) => {
    setSelectedRoutine(routine);
    setActiveStep(0);
  };

  const handleNextStep = () => {
    if (selectedRoutine && activeStep < selectedRoutine.steps.length - 1) {
      setActiveStep(activeStep + 1);
    } else {
      setSelectedRoutine(null);
      setActiveStep(0);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Rhythm Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-muted-foreground">Your daily rhythm, capacity, and suggested routines</p>
            <ContextBadge />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ContextSelector compact />
          <Button variant="outline" onClick={() => setShowEstimator(true)} data-testid="button-capacity-check">
            <Battery className="w-4 h-4 mr-2" />
            Capacity Check-in
          </Button>
          <Link href="/routines">
            <Button variant="outline" data-testid="link-routine-builder">
              <Clock className="w-4 h-4 mr-2" />
              Routine Builder
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className={phaseConfig.color}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-white/50 dark:bg-black/20">
              <PhaseIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium opacity-80">Current Phase</p>
              <p className="text-xl font-bold">{phaseConfig.label}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <Battery className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Capacity</p>
              <p className="text-xl font-bold">
                {latestCapacity ? `${latestCapacity.overallCapacity}/5` : 'Not checked'}
              </p>
              {latestCapacity && (
                <p className="text-xs text-muted-foreground">
                  {CAPACITY_LABELS[Math.round(latestCapacity.overallCapacity)]}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
              <Sparkles className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">7-Day Average</p>
              <p className="text-xl font-bold">
                {avgCapacity ? `${avgCapacity}/5` : 'No data'}
              </p>
              {avgCapacity && (
                <p className="text-xs text-muted-foreground">
                  {CAPACITY_LABELS[Math.round(avgCapacity)]}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {sensoryContext && sensoryContext.level === 'high' && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800 dark:text-red-200">High Sensory Load Detected</p>
              <p className="text-sm text-red-700 dark:text-red-300">
                Consider a sensory-safe routine or reducing input before continuing.
              </p>
            </div>
            <Button 
              size="sm" 
              variant="outline"
              className="ml-auto border-red-300 dark:border-red-700"
              onClick={() => {
                const sensoryRoutine = routines.find(r => r.phase === 'sensory-safe');
                if (sensoryRoutine) handleStartRoutine(sensoryRoutine);
              }}
              data-testid="button-sensory-safe"
            >
              Sensory Reset
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              Suggested Routines
            </CardTitle>
            <CardDescription>
              Based on your current phase, capacity, and context
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredSuggestedRoutines.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No routines match your current state. Try a capacity check-in first.
              </p>
            ) : (
              filteredSuggestedRoutines.map(routine => {
                const RoutinePhaseIcon = PHASE_CONFIG[routine.phase].icon;
                return (
                  <div 
                    key={routine.id}
                    className="p-3 rounded-lg border hover-elevate cursor-pointer"
                    onClick={() => handleStartRoutine(routine)}
                    data-testid={`card-routine-${routine.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <RoutinePhaseIcon className="w-4 h-4 text-muted-foreground" />
                        <h4 className="font-medium">{routine.name}</h4>
                      </div>
                      <Button size="sm" variant="ghost" data-testid={`button-start-routine-${routine.id}`}>
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{routine.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        <Timer className="w-3 h-3 mr-1" />
                        {routine.estimatedDuration}min
                      </Badge>
                      {routine.capacityLevel && (
                        <Badge variant="outline" className="text-xs">
                          {routine.capacityLevel} capacity
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Context-Specific Routines */}
        {activeContext && contextRoutines.length > 0 && (
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-purple-600" />
                {activeContext.name} Routines
              </CardTitle>
              <CardDescription>
                Routines suited for your {activeContext.name.toLowerCase()} context
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {contextRoutines.map(routine => {
                const RoutinePhaseIcon = PHASE_CONFIG[routine.phase].icon;
                return (
                  <div 
                    key={routine.id}
                    className="p-3 rounded-lg border border-purple-100 dark:border-purple-900 hover-elevate cursor-pointer bg-purple-50/50 dark:bg-purple-950/20"
                    onClick={() => handleStartRoutine(routine)}
                    data-testid={`card-context-routine-${routine.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <RoutinePhaseIcon className="w-4 h-4 text-purple-600" />
                        <h4 className="font-medium">{routine.name}</h4>
                      </div>
                      <Button size="sm" variant="ghost">
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{routine.description}</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Active Routines
            </CardTitle>
            <CardDescription>
              Your enabled routines by phase
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(PHASE_CONFIG).map(([phase, config]) => {
              const PhaseIconSmall = config.icon;
              const phaseRoutines = activeRoutines.filter(r => r.phase === phase);
              
              return (
                <div key={phase} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
                  <div className="flex items-center gap-2">
                    <PhaseIconSmall className={`w-4 h-4 ${config.color.split(' ')[0]}`} />
                    <span className="text-sm font-medium">{config.label}</span>
                  </div>
                  <Badge variant="outline">{phaseRoutines.length} active</Badge>
                </div>
              );
            })}

            <Link href="/routines" className="block">
              <Button variant="outline" className="w-full mt-2" data-testid="link-manage-routines">
                Manage Routines
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {sensoryContext && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Waves className="w-5 h-5 text-purple-600" />
              Sensory Context
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-sm text-muted-foreground">Sensory Load</p>
                <p className={`font-medium ${sensoryContext.color}`}>{sensoryContext.label}</p>
              </div>
              {todayBodyFactors && (
                <>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-sm text-muted-foreground">Social Load</p>
                    <p className="font-medium">
                      {todayBodyFactors.socialLoad >= 4 ? 'High' : 
                       todayBodyFactors.socialLoad >= 3 ? 'Moderate' : 'Low'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-sm text-muted-foreground">Sleep Quality</p>
                    <p className="font-medium">
                      {todayBodyFactors.sleep >= 4 ? 'Good' : 
                       todayBodyFactors.sleep >= 3 ? 'Moderate' : 'Poor'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showEstimator} onOpenChange={setShowEstimator}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Capacity Check-in</DialogTitle>
            <DialogDescription>
              Rate your current capacity across four dimensions
            </DialogDescription>
          </DialogHeader>
          <CapacityEstimator onComplete={() => setShowEstimator(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedRoutine} onOpenChange={() => setSelectedRoutine(null)}>
        <DialogContent className="max-w-lg">
          {selectedRoutine && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {(() => {
                    const Icon = PHASE_CONFIG[selectedRoutine.phase].icon;
                    return <Icon className="w-5 h-5" />;
                  })()}
                  {selectedRoutine.name}
                </DialogTitle>
                <DialogDescription>
                  Step {activeStep + 1} of {selectedRoutine.steps.length}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex gap-1">
                  {selectedRoutine.steps.map((_, idx) => (
                    <div 
                      key={idx}
                      className={`h-1 flex-1 rounded-full ${
                        idx < activeStep ? 'bg-green-500' : 
                        idx === activeStep ? 'bg-blue-500' : 'bg-secondary'
                      }`}
                    />
                  ))}
                </div>

                <Card className="border-blue-200 dark:border-blue-800">
                  <CardContent className="p-4">
                    <h3 className="font-medium text-lg mb-2">
                      {selectedRoutine.steps[activeStep].title}
                    </h3>
                    {selectedRoutine.steps[activeStep].description && (
                      <p className="text-muted-foreground mb-3">
                        {selectedRoutine.steps[activeStep].description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2">
                      {selectedRoutine.steps[activeStep].duration && (
                        <Badge variant="secondary">
                          <Timer className="w-3 h-3 mr-1" />
                          {selectedRoutine.steps[activeStep].duration}min
                        </Badge>
                      )}
                      <Badge variant="outline">
                        {selectedRoutine.steps[activeStep].pacing} pace
                      </Badge>
                      {selectedRoutine.steps[activeStep].linkedProtocolId && (
                        <Badge variant="outline" className="text-blue-600">
                          <Link2 className="w-3 h-3 mr-1" />
                          Linked Protocol
                        </Badge>
                      )}
                      {selectedRoutine.steps[activeStep].linkedExperimentId && (
                        <Badge variant="outline" className="text-green-600">
                          <Link2 className="w-3 h-3 mr-1" />
                          Linked Experiment
                        </Badge>
                      )}
                    </div>

                    {selectedRoutine.steps[activeStep].sensoryNotes && (
                      <div className="mt-3 p-2 rounded bg-purple-50 dark:bg-purple-950/30 text-sm">
                        <span className="font-medium text-purple-700 dark:text-purple-300">
                          Sensory Note: 
                        </span>{' '}
                        <span className="text-purple-600 dark:text-purple-400">
                          {selectedRoutine.steps[activeStep].sensoryNotes}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedRoutine(null)}
                    className="flex-1"
                  >
                    Exit Routine
                  </Button>
                  <Button 
                    onClick={handleNextStep}
                    className="flex-1"
                    data-testid="button-next-step"
                  >
                    {activeStep < selectedRoutine.steps.length - 1 ? (
                      <>Next Step <ChevronRight className="w-4 h-4 ml-1" /></>
                    ) : (
                      <>Complete <CheckCircle2 className="w-4 h-4 ml-1" /></>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}