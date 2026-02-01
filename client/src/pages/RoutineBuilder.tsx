import { useState } from "react";
import { useMicroMessage } from "@/components/ui/micro-message";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  useRoutines, useProtocols, useExperiments, useManual,
  Routine, RoutineStep, RhythmPhase, PacingType
} from "@/hooks/use-data";
import { 
  Plus, Trash2, GripVertical, Clock, Sun, Sunset, Moon, 
  Shield, Waves, Edit2, Copy, Timer, Link2, Save, X,
  ChevronUp, ChevronDown, Play, Eye
} from "lucide-react";
import { nanoid } from "nanoid";
import { Link } from "wouter";

const PHASE_OPTIONS: { value: RhythmPhase; label: string; icon: typeof Sun }[] = [
  { value: 'morning', label: 'Morning', icon: Sun },
  { value: 'mid-day', label: 'Mid-Day', icon: Sunset },
  { value: 'evening', label: 'Evening', icon: Moon },
  { value: 'shutdown-safe', label: 'Shutdown-Safe', icon: Shield },
  { value: 'sensory-safe', label: 'Sensory-Safe', icon: Waves },
];

const PACING_OPTIONS: { value: PacingType; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'gentle', label: 'Gentle' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'flexible', label: 'Flexible' },
];

const CAPACITY_LEVELS = [
  { value: 'low', label: 'Low Capacity' },
  { value: 'medium', label: 'Medium Capacity' },
  { value: 'high', label: 'High Capacity' },
];

const SENSORY_CONTEXTS = [
  { value: 'low-stim', label: 'Low Stimulation' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'flexible', label: 'Flexible' },
];

export default function RoutineBuilder() {
  const { showMessage } = useMicroMessage();
  const { routines, addRoutine, updateRoutine, deleteRoutine, toggleActive } = useRoutines();
  const { protocols } = useProtocols();
  const { experiments } = useExperiments();
  const { sections } = useManual();
  
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [previewRoutine, setPreviewRoutine] = useState<Routine | null>(null);
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phase, setPhase] = useState<RhythmPhase>("morning");
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [tags, setTags] = useState("");
  const [capacityLevel, setCapacityLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [sensoryContext, setSensoryContext] = useState<'low-stim' | 'moderate' | 'flexible'>('moderate');
  const [linkedOMSections, setLinkedOMSections] = useState<string[]>([]);
  const [isPractitioner, setIsPractitioner] = useState(false);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPhase("morning");
    setSteps([]);
    setTags("");
    setCapacityLevel('medium');
    setSensoryContext('moderate');
    setLinkedOMSections([]);
    setIsPractitioner(false);
    setEditingRoutine(null);
  };

  const handleStartNew = () => {
    resetForm();
    setShowForm(true);
  };

  const handleEdit = (routine: Routine) => {
    setEditingRoutine(routine);
    setName(routine.name);
    setDescription(routine.description);
    setPhase(routine.phase);
    setSteps([...routine.steps]);
    setTags(routine.tags.join(", "));
    setCapacityLevel(routine.capacityLevel || 'medium');
    setSensoryContext(routine.sensoryContext || 'moderate');
    setLinkedOMSections(routine.linkedOMSections || []);
    setIsPractitioner(routine.isPractitionerRoutine || false);
    setShowForm(true);
  };

  const handleDuplicate = (routine: Routine) => {
    const newRoutine = {
      ...routine,
      name: `${routine.name} (Copy)`,
      isActive: false,
      steps: routine.steps.map(s => ({ ...s, id: nanoid() }))
    };
    addRoutine(newRoutine);
  };

  const handleAddStep = () => {
    const newStep: RoutineStep = {
      id: nanoid(),
      title: "",
      pacing: "gentle",
      order: steps.length,
    };
    setSteps([...steps, newStep]);
  };

  const handleUpdateStep = (stepId: string, updates: Partial<RoutineStep>) => {
    setSteps(steps.map(s => s.id === stepId ? { ...s, ...updates } : s));
  };

  const handleDeleteStep = (stepId: string) => {
    setSteps(steps.filter(s => s.id !== stepId).map((s, idx) => ({ ...s, order: idx })));
  };

  const handleMoveStep = (stepId: string, direction: 'up' | 'down') => {
    const index = steps.findIndex(s => s.id === stepId);
    if (direction === 'up' && index > 0) {
      const newSteps = [...steps];
      [newSteps[index - 1], newSteps[index]] = [newSteps[index], newSteps[index - 1]];
      setSteps(newSteps.map((s, idx) => ({ ...s, order: idx })));
    } else if (direction === 'down' && index < steps.length - 1) {
      const newSteps = [...steps];
      [newSteps[index], newSteps[index + 1]] = [newSteps[index + 1], newSteps[index]];
      setSteps(newSteps.map((s, idx) => ({ ...s, order: idx })));
    }
  };

  const handleSave = () => {
    const totalDuration = steps.reduce((sum, s) => sum + (s.duration || 0), 0);
    const routineData = {
      name,
      description,
      phase,
      steps: steps.map((s, idx) => ({ ...s, order: idx })),
      tags: tags.split(",").map(t => t.trim()).filter(Boolean),
      linkedOMSections: linkedOMSections.length > 0 ? linkedOMSections : undefined,
      isActive: editingRoutine?.isActive ?? true,
      isPractitionerRoutine: isPractitioner,
      estimatedDuration: totalDuration > 0 ? totalDuration : undefined,
      capacityLevel,
      sensoryContext,
    };

    if (editingRoutine) {
      updateRoutine(editingRoutine.id, routineData);
    } else {
      addRoutine(routineData);
    }
    
    setShowForm(false);
    resetForm();
    showMessage("task_complete");
  };

  const getPhaseIcon = (p: RhythmPhase) => {
    const opt = PHASE_OPTIONS.find(o => o.value === p);
    return opt ? opt.icon : Sun;
  };

  const userRoutines = routines.filter(r => !r.isPractitionerRoutine);
  const practitionerRoutines = routines.filter(r => r.isPractitionerRoutine);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Routine Builder</h1>
          <p className="text-muted-foreground">Create and manage your daily rhythms and routines</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/rhythm">
            <Button variant="outline" data-testid="link-rhythm-dashboard">
              <Play className="w-4 h-4 mr-2" />
              Rhythm Dashboard
            </Button>
          </Link>
          <Button onClick={handleStartNew} data-testid="button-create-routine">
            <Plus className="w-4 h-4 mr-2" />
            Create Routine
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle>{editingRoutine ? 'Edit Routine' : 'Create New Routine'}</CardTitle>
            <CardDescription>
              Build a routine with steps, timing, and sensory considerations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Routine Name</label>
                <Input
                  placeholder="e.g., Gentle Morning Start"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-routine-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phase</label>
                <Select value={phase} onValueChange={(v) => setPhase(v as RhythmPhase)}>
                  <SelectTrigger data-testid="select-phase">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PHASE_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <opt.icon className="w-4 h-4" />
                          {opt.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="What is this routine for? When should it be used?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                data-testid="input-routine-description"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Capacity Level</label>
                <Select value={capacityLevel} onValueChange={(v) => setCapacityLevel(v as typeof capacityLevel)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CAPACITY_LEVELS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sensory Context</label>
                <Select value={sensoryContext} onValueChange={(v) => setSensoryContext(v as typeof sensoryContext)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SENSORY_CONTEXTS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tags (comma-separated)</label>
                <Input
                  placeholder="morning, gentle, quick"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Steps</label>
                <Button size="sm" variant="outline" onClick={handleAddStep} data-testid="button-add-step">
                  <Plus className="w-3 h-3 mr-1" /> Add Step
                </Button>
              </div>

              {steps.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No steps yet. Add steps to build your routine.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {steps.sort((a, b) => a.order - b.order).map((step, idx) => (
                    <Card key={step.id} className="border-secondary">
                      <CardContent className="p-3 space-y-3">
                        <div className="flex items-start gap-2">
                          <div className="flex flex-col gap-1 pt-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveStep(step.id, 'up')}
                              disabled={idx === 0}
                            >
                              <ChevronUp className="w-3 h-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveStep(step.id, 'down')}
                              disabled={idx === steps.length - 1}
                            >
                              <ChevronDown className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">{idx + 1}</Badge>
                              <Input
                                placeholder="Step title"
                                value={step.title}
                                onChange={(e) => handleUpdateStep(step.id, { title: e.target.value })}
                                className="flex-1"
                              />
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => handleDeleteStep(step.id)}
                              >
                                <Trash2 className="w-3 h-3 text-destructive" />
                              </Button>
                            </div>
                            <Textarea
                              placeholder="Description (optional)"
                              value={step.description || ""}
                              onChange={(e) => handleUpdateStep(step.id, { description: e.target.value })}
                              rows={2}
                              className="text-sm"
                            />
                            <div className="grid gap-2 sm:grid-cols-3">
                              <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">Duration (min)</label>
                                <Input
                                  type="number"
                                  placeholder="5"
                                  value={step.duration || ""}
                                  onChange={(e) => handleUpdateStep(step.id, { duration: parseInt(e.target.value) || undefined })}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">Pacing</label>
                                <Select 
                                  value={step.pacing} 
                                  onValueChange={(v) => handleUpdateStep(step.id, { pacing: v as PacingType })}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {PACING_OPTIONS.map(opt => (
                                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex items-end gap-2">
                                <div className="flex items-center gap-1">
                                  <Switch
                                    checked={step.hasTimer || false}
                                    onCheckedChange={(c) => handleUpdateStep(step.id, { hasTimer: c })}
                                  />
                                  <span className="text-xs">Timer</span>
                                </div>
                              </div>
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                              <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">Link Protocol</label>
                                <Select 
                                  value={step.linkedProtocolId || "none"} 
                                  onValueChange={(v) => handleUpdateStep(step.id, { linkedProtocolId: v === "none" ? undefined : v })}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="None" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {protocols.map(p => (
                                      <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs text-muted-foreground">Link Experiment</label>
                                <Select 
                                  value={step.linkedExperimentId || "none"} 
                                  onValueChange={(v) => handleUpdateStep(step.id, { linkedExperimentId: v === "none" ? undefined : v })}
                                >
                                  <SelectTrigger data-testid={`select-experiment-${step.id}`}>
                                    <SelectValue placeholder="None" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {experiments.map(e => (
                                      <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs text-muted-foreground">Sensory Notes</label>
                              <Input
                                placeholder="Any sensory considerations for this step?"
                                value={step.sensoryNotes || ""}
                                onChange={(e) => handleUpdateStep(step.id, { sensoryNotes: e.target.value })}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {sections.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Link to Operating Manual Sections</label>
                <div className="flex flex-wrap gap-2">
                  {sections.map(section => (
                    <Badge
                      key={section.id}
                      variant={linkedOMSections.includes(section.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        if (linkedOMSections.includes(section.id)) {
                          setLinkedOMSections(linkedOMSections.filter(id => id !== section.id));
                        } else {
                          setLinkedOMSections([...linkedOMSections, section.id]);
                        }
                      }}
                    >
                      {section.title}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Switch
                checked={isPractitioner}
                onCheckedChange={setIsPractitioner}
              />
              <span className="text-sm">Practitioner Routine</span>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={!name || steps.length === 0} data-testid="button-save-routine">
                <Save className="w-4 h-4 mr-2" />
                {editingRoutine ? 'Update Routine' : 'Save Routine'}
              </Button>
              <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your Routines ({userRoutines.length})</h2>
        
        {userRoutines.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">No routines yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first routine to build capacity-aware daily rhythms.
              </p>
              <Button onClick={handleStartNew}>
                <Plus className="w-4 h-4 mr-2" />
                Create Routine
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {userRoutines.map(routine => {
              const PhaseIcon = getPhaseIcon(routine.phase);
              return (
                <Card key={routine.id} className={routine.isActive ? '' : 'opacity-60'}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PhaseIcon className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <h3 className="font-medium">{routine.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">{routine.description}</p>
                        </div>
                      </div>
                      <Switch
                        checked={routine.isActive}
                        onCheckedChange={() => toggleActive(routine.id)}
                      />
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-3">
                      <Badge variant="secondary">
                        <Timer className="w-3 h-3 mr-1" />
                        {routine.estimatedDuration || '?'}min
                      </Badge>
                      <Badge variant="outline">{routine.steps.length} steps</Badge>
                      <Badge variant="outline">{routine.capacityLevel || 'any'} capacity</Badge>
                    </div>

                    <div className="flex gap-1 mt-3">
                      <Button size="sm" variant="ghost" onClick={() => setPreviewRoutine(routine)}>
                        <Eye className="w-3 h-3 mr-1" /> Preview
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(routine)}>
                        <Edit2 className="w-3 h-3 mr-1" /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDuplicate(routine)}>
                        <Copy className="w-3 h-3 mr-1" /> Copy
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => deleteRoutine(routine.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {practitionerRoutines.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-600" />
            Practitioner Routines ({practitionerRoutines.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {practitionerRoutines.map(routine => {
              const PhaseIcon = getPhaseIcon(routine.phase);
              return (
                <Card key={routine.id} className="border-teal-200 dark:border-teal-800">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PhaseIcon className="w-5 h-5 text-teal-600" />
                        <div>
                          <h3 className="font-medium">{routine.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">{routine.description}</p>
                        </div>
                      </div>
                      <Badge className="bg-teal-600">Practitioner</Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-3">
                      <Badge variant="secondary">
                        <Timer className="w-3 h-3 mr-1" />
                        {routine.estimatedDuration || '?'}min
                      </Badge>
                      <Badge variant="outline">{routine.steps.length} steps</Badge>
                    </div>

                    <div className="flex gap-1 mt-3">
                      <Button size="sm" variant="ghost" onClick={() => setPreviewRoutine(routine)}>
                        <Eye className="w-3 h-3 mr-1" /> Preview
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(routine)}>
                        <Edit2 className="w-3 h-3 mr-1" /> Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <Dialog open={!!previewRoutine} onOpenChange={() => setPreviewRoutine(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          {previewRoutine && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {(() => {
                    const Icon = getPhaseIcon(previewRoutine.phase);
                    return <Icon className="w-5 h-5" />;
                  })()}
                  {previewRoutine.name}
                </DialogTitle>
                <DialogDescription>{previewRoutine.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    <Timer className="w-3 h-3 mr-1" />
                    {previewRoutine.estimatedDuration}min total
                  </Badge>
                  <Badge variant="outline">{previewRoutine.capacityLevel} capacity</Badge>
                  <Badge variant="outline">{previewRoutine.sensoryContext}</Badge>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Steps ({previewRoutine.steps.length})</h4>
                  {previewRoutine.steps.sort((a, b) => a.order - b.order).map((step, idx) => (
                    <div key={step.id} className="p-3 rounded-lg bg-secondary/30">
                      <div className="flex items-start gap-2">
                        <Badge variant="outline" className="mt-0.5">{idx + 1}</Badge>
                        <div className="flex-1">
                          <p className="font-medium">{step.title}</p>
                          {step.description && (
                            <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                          )}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {step.duration && (
                              <Badge variant="secondary" className="text-xs">
                                {step.duration}min
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">{step.pacing}</Badge>
                            {step.hasTimer && (
                              <Badge variant="outline" className="text-xs">
                                <Timer className="w-2 h-2 mr-1" /> timer
                              </Badge>
                            )}
                          </div>
                          {step.sensoryNotes && (
                            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">
                              Sensory: {step.sensoryNotes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setPreviewRoutine(null)}>Close</Button>
                <Link href="/rhythm">
                  <Button>
                    <Play className="w-4 h-4 mr-2" />
                    Go to Rhythm Dashboard
                  </Button>
                </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}