import { useState, useMemo } from "react";
import { useCycleTracking, CyclePhase } from "@/hooks/use-data";
import { useMicroMessage } from "@/components/ui/micro-message";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Moon,
  Sun,
  Calendar,
  Plus,
  TrendingUp,
  TrendingDown,
  Activity,
  Brain,
  Heart,
  Zap,
  Pill,
  BarChart3,
  Settings,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff
} from "lucide-react";
import { format, subDays, startOfDay, eachDayOfInterval, isSameDay } from "date-fns";

const PHASE_CONFIG: Record<CyclePhase, { label: string; color: string; bgColor: string; description: string }> = {
  menstrual: { label: 'Menstrual', color: 'text-red-500', bgColor: 'bg-red-500/10', description: 'Days 1-5 typically' },
  follicular: { label: 'Follicular', color: 'text-green-500', bgColor: 'bg-green-500/10', description: 'Rising energy and focus' },
  ovulatory: { label: 'Ovulatory', color: 'text-amber-500', bgColor: 'bg-amber-500/10', description: 'Peak energy window' },
  luteal: { label: 'Luteal', color: 'text-purple-500', bgColor: 'bg-purple-500/10', description: 'Winding down phase' },
  unknown: { label: 'Unknown', color: 'text-gray-500', bgColor: 'bg-gray-500/10', description: 'Not tracked' },
};

export default function CycleTracking() {
  const { showMessage } = useMicroMessage();
  const { 
    entries,
    pattern,
    cycleLength,
    trackingEnabled,
    currentPhaseInfo,
    setCycleLength,
    setTrackingEnabled,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntryForDate,
    calculatePattern,
  } = useCycleTracking();
  const { toast } = useToast();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [formData, setFormData] = useState({
    phase: 'unknown' as CyclePhase,
    dayOfCycle: 1,
    energy: 3,
    sensoryLoad: 3,
    emotionalRegulation: 3,
    executiveFunction: 3,
    painLevel: 1,
    focusLevel: 3,
    medicationEffectiveness: 3,
    symptoms: '',
    notes: '',
  });

  const today = new Date();
  const last30Days = useMemo(() => {
    return eachDayOfInterval({
      start: subDays(today, 29),
      end: today,
    });
  }, [today]);

  const existingEntry = useMemo(() => {
    return getEntryForDate(selectedDate);
  }, [selectedDate, entries]);

  const handleOpenAdd = (date: Date) => {
    setSelectedDate(date);
    const existing = getEntryForDate(date);
    if (existing) {
      setFormData({
        phase: existing.phase,
        dayOfCycle: existing.dayOfCycle,
        energy: existing.energy,
        sensoryLoad: existing.sensoryLoad,
        emotionalRegulation: existing.emotionalRegulation,
        executiveFunction: existing.executiveFunction,
        painLevel: existing.painLevel || 1,
        focusLevel: existing.focusLevel || 3,
        medicationEffectiveness: existing.medicationEffectiveness || 3,
        symptoms: existing.symptoms?.join(', ') || '',
        notes: existing.notes || '',
      });
    } else {
      setFormData({
        phase: currentPhaseInfo.phase,
        dayOfCycle: currentPhaseInfo.dayOfCycle || 1,
        energy: 3,
        sensoryLoad: 3,
        emotionalRegulation: 3,
        executiveFunction: 3,
        painLevel: 1,
        focusLevel: 3,
        medicationEffectiveness: 3,
        symptoms: '',
        notes: '',
      });
    }
    setShowAddDialog(true);
  };

  const handleSave = () => {
    const data = {
      date: selectedDate,
      phase: formData.phase,
      dayOfCycle: formData.dayOfCycle,
      energy: formData.energy,
      sensoryLoad: formData.sensoryLoad,
      emotionalRegulation: formData.emotionalRegulation,
      executiveFunction: formData.executiveFunction,
      painLevel: formData.painLevel,
      focusLevel: formData.focusLevel,
      medicationEffectiveness: formData.medicationEffectiveness,
      symptoms: formData.symptoms ? formData.symptoms.split(',').map(s => s.trim()) : undefined,
      notes: formData.notes || undefined,
    };

    if (existingEntry) {
      updateEntry(existingEntry.id, data);
      toast({ title: "Entry updated" });
    } else {
      addEntry(data);
      toast({ title: "Entry logged" });
    }
    setShowAddDialog(false);
    showMessage("task_complete");
  };

  const handleRecalculatePattern = () => {
    const result = calculatePattern();
    if (result) {
      toast({ title: "Pattern recalculated", description: "Based on your recent entries" });
    } else {
      toast({ title: "Not enough data", description: "Log at least 7 days to see patterns", variant: "destructive" });
    }
  };

  const phaseConfig = PHASE_CONFIG[currentPhaseInfo.phase];

  if (!trackingEnabled) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="h-5 w-5" />
              Cycle Tracking
            </CardTitle>
            <CardDescription>
              Track your menstrual cycle to understand how it affects your energy, 
              sensory processing, and executive function.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This feature is optional. Enable it if you'd like to track cycle-related patterns 
              and receive phase-aware suggestions.
            </p>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Enable Cycle Tracking</p>
                <p className="text-sm text-muted-foreground">Track phases and correlations</p>
              </div>
              <Switch
                checked={trackingEnabled}
                onCheckedChange={setTrackingEnabled}
                data-testid="switch-enable-tracking"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-cycle-title">
            <Moon className="h-6 w-6" />
            Cycle Tracking
          </h1>
          <p className="text-muted-foreground">Track patterns across your cycle</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setTrackingEnabled(false)}>
            <EyeOff className="h-4 w-4 mr-1" />
            Disable
          </Button>
          <Button onClick={() => handleOpenAdd(today)} data-testid="button-log-today">
            <Plus className="h-4 w-4 mr-1" />
            Log Today
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={`${phaseConfig.bgColor} border-l-4`} style={{ borderLeftColor: `var(--${phaseConfig.color.replace('text-', '')})` }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Phase</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge className={phaseConfig.bgColor}>
                <span className={phaseConfig.color}>{phaseConfig.label}</span>
              </Badge>
              <span className="text-sm text-muted-foreground">Day {currentPhaseInfo.dayOfCycle}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{phaseConfig.description}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cycle Length</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(parseInt(e.target.value) || 28)}
                className="w-20"
                min={21}
                max={40}
                data-testid="input-cycle-length"
              />
              <span className="text-sm text-muted-foreground">days</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Entries Logged</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{entries.length}</span>
              <Button variant="ghost" size="sm" onClick={handleRecalculatePattern} data-testid="button-recalculate">
                <BarChart3 className="h-4 w-4 mr-1" />
                Recalculate
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Last 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
              <div key={i} className="text-center text-xs font-medium text-muted-foreground p-1">
                {day}
              </div>
            ))}
            {last30Days.map(date => {
              const entry = getEntryForDate(date);
              const config = entry ? PHASE_CONFIG[entry.phase] : null;
              return (
                <button
                  key={date.toISOString()}
                  onClick={() => handleOpenAdd(date)}
                  className={`aspect-square p-1 rounded border text-center text-xs transition-colors hover:bg-muted ${
                    config ? config.bgColor : 'border-muted/50'
                  } ${isSameDay(date, today) ? 'ring-2 ring-primary' : ''}`}
                  data-testid={`button-day-${format(date, 'yyyy-MM-dd')}`}
                >
                  {format(date, 'd')}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {pattern && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Phase Patterns
            </CardTitle>
            <CardDescription>Average levels by cycle phase</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {pattern.phasePatterns.map(pp => {
                const config = PHASE_CONFIG[pp.phase];
                return (
                  <div key={pp.phase} className={`p-3 rounded-lg ${config.bgColor}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className={config.color}>{config.label}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Zap className="h-3 w-3 text-amber-500" />
                        <span>Energy: {pp.avgEnergy.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Brain className="h-3 w-3 text-purple-500" />
                        <span>Sensory: {pp.avgSensoryLoad.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="h-3 w-3 text-pink-500" />
                        <span>Emotional: {pp.avgEmotionalRegulation.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity className="h-3 w-3 text-blue-500" />
                        <span>Executive: {pp.avgExecutiveFunction.toFixed(1)}</span>
                      </div>
                    </div>
                    {pp.commonSymptoms.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {pp.commonSymptoms.slice(0, 3).map((s, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Recent Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {entries.slice(0, 7).map(entry => {
                const config = PHASE_CONFIG[entry.phase];
                return (
                  <div 
                    key={entry.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleOpenAdd(new Date(entry.date))}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={config.color}>{config.label}</Badge>
                      <span className="text-sm">{format(new Date(entry.date), 'MMM d')}</span>
                      <span className="text-xs text-muted-foreground">Day {entry.dayOfCycle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>E:{entry.energy}</span>
                      <span>S:{entry.sensoryLoad}</span>
                      <span>F:{entry.executiveFunction}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {existingEntry ? 'Edit Entry' : 'Log Entry'} - {format(selectedDate, 'MMM d, yyyy')}
            </DialogTitle>
            <DialogDescription>
              Track how you're feeling today
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phase</Label>
                <Select
                  value={formData.phase}
                  onValueChange={(v) => setFormData({ ...formData, phase: v as CyclePhase })}
                >
                  <SelectTrigger data-testid="select-phase">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PHASE_CONFIG).map(([phase, config]) => (
                      <SelectItem key={phase} value={phase}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Day of Cycle</Label>
                <Input
                  type="number"
                  value={formData.dayOfCycle}
                  onChange={(e) => setFormData({ ...formData, dayOfCycle: parseInt(e.target.value) || 1 })}
                  min={1}
                  max={cycleLength}
                  data-testid="input-day-of-cycle"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-amber-500" />
                    Energy
                  </Label>
                  <span className="text-sm text-muted-foreground">{formData.energy}/5</span>
                </div>
                <Slider
                  value={[formData.energy]}
                  onValueChange={([v]) => setFormData({ ...formData, energy: v })}
                  min={1}
                  max={5}
                  step={1}
                  data-testid="slider-energy"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="flex items-center gap-1">
                    <Brain className="h-3 w-3 text-purple-500" />
                    Sensory Load
                  </Label>
                  <span className="text-sm text-muted-foreground">{formData.sensoryLoad}/5</span>
                </div>
                <Slider
                  value={[formData.sensoryLoad]}
                  onValueChange={([v]) => setFormData({ ...formData, sensoryLoad: v })}
                  min={1}
                  max={5}
                  step={1}
                  data-testid="slider-sensory"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-pink-500" />
                    Emotional Regulation
                  </Label>
                  <span className="text-sm text-muted-foreground">{formData.emotionalRegulation}/5</span>
                </div>
                <Slider
                  value={[formData.emotionalRegulation]}
                  onValueChange={([v]) => setFormData({ ...formData, emotionalRegulation: v })}
                  min={1}
                  max={5}
                  step={1}
                  data-testid="slider-emotional"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="flex items-center gap-1">
                    <Activity className="h-3 w-3 text-blue-500" />
                    Executive Function
                  </Label>
                  <span className="text-sm text-muted-foreground">{formData.executiveFunction}/5</span>
                </div>
                <Slider
                  value={[formData.executiveFunction]}
                  onValueChange={([v]) => setFormData({ ...formData, executiveFunction: v })}
                  min={1}
                  max={5}
                  step={1}
                  data-testid="slider-executive"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="flex items-center gap-1">
                    <Pill className="h-3 w-3 text-cyan-500" />
                    Medication Effectiveness
                  </Label>
                  <span className="text-sm text-muted-foreground">{formData.medicationEffectiveness}/5</span>
                </div>
                <Slider
                  value={[formData.medicationEffectiveness]}
                  onValueChange={([v]) => setFormData({ ...formData, medicationEffectiveness: v })}
                  min={1}
                  max={5}
                  step={1}
                  data-testid="slider-medication"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>What I'm Noticing (comma-separated)</Label>
              <Input
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                placeholder="e.g., headache, fatigue, cramps"
                data-testid="input-symptoms"
              />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any additional observations..."
                rows={2}
                data-testid="textarea-notes"
              />
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            {existingEntry && (
              <Button
                variant="destructive"
                onClick={() => {
                  deleteEntry(existingEntry.id);
                  setShowAddDialog(false);
                  toast({ title: "Entry deleted" });
                }}
                data-testid="button-delete-entry"
              >
                Delete
              </Button>
            )}
            <Button onClick={handleSave} data-testid="button-save-entry">
              {existingEntry ? 'Update' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
