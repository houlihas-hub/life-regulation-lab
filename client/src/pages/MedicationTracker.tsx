import { useState, useMemo } from "react";
import { useMedicationTracker, Medication, MedicationLog } from "@/hooks/use-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Pill,
  Plus,
  Clock,
  Calendar,
  FileText,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  BarChart3,
  Settings,
  Trash2,
  Edit,
  Copy
} from "lucide-react";
import { format, subDays, startOfDay } from "date-fns";

export default function MedicationTracker() {
  const { 
    medications,
    activeMedications,
    logs,
    insights,
    summaries,
    addMedication,
    updateMedication,
    deleteMedication,
    addLog,
    updateLog,
    deleteLog,
    getLogsForMedication,
    addInsight,
    generateSummary,
    exportSummary,
  } = useMedicationTracker();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('log');
  const [showAddMedDialog, setShowAddMedDialog] = useState(false);
  const [showLogDialog, setShowLogDialog] = useState(false);
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  
  const [medForm, setMedForm] = useState({
    name: '',
    dosage: '',
    frequency: 'once daily',
    prescribedFor: '',
    notes: '',
  });

  const [logForm, setLogForm] = useState({
    medicationId: '',
    time: format(new Date(), 'HH:mm'),
    doseTaken: '',
    withFood: false,
    missedDose: false,
    sideEffects: [] as { name: string; severity: 1 | 2 | 3 | 4 | 5 }[],
    focus: 3,
    energy: 3,
    mood: 3,
    notes: '',
  });

  const [summaryForm, setSummaryForm] = useState({
    title: 'Medication Summary',
    daysBack: 30,
    questions: [''] as string[],
  });

  const [newSideEffect, setNewSideEffect] = useState({ name: '', severity: 3 as 1 | 2 | 3 | 4 | 5 });

  const today = new Date();
  const recentLogs = logs.slice(0, 20);

  const handleAddMedication = () => {
    if (!medForm.name) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    
    addMedication({
      name: medForm.name,
      dosage: medForm.dosage,
      frequency: medForm.frequency,
      prescribedFor: medForm.prescribedFor || undefined,
      notes: medForm.notes || undefined,
      isActive: true,
    });
    
    setMedForm({ name: '', dosage: '', frequency: 'once daily', prescribedFor: '', notes: '' });
    setShowAddMedDialog(false);
    toast({ title: "Medication added" });
  };

  const handleLogDose = () => {
    if (!logForm.medicationId) {
      toast({ title: "Select a medication", variant: "destructive" });
      return;
    }

    const med = medications.find(m => m.id === logForm.medicationId);
    
    addLog({
      medicationId: logForm.medicationId,
      medicationName: med?.name || 'Unknown',
      date: today,
      time: logForm.time,
      doseTaken: logForm.doseTaken || med?.dosage || '',
      withFood: logForm.withFood,
      missedDose: logForm.missedDose,
      sideEffects: logForm.sideEffects.length > 0 ? logForm.sideEffects : undefined,
      perceivedImpact: {
        focus: logForm.focus,
        energy: logForm.energy,
        mood: logForm.mood,
      },
      notes: logForm.notes || undefined,
    });

    setLogForm({
      medicationId: '',
      time: format(new Date(), 'HH:mm'),
      doseTaken: '',
      withFood: false,
      missedDose: false,
      sideEffects: [],
      focus: 3,
      energy: 3,
      mood: 3,
      notes: '',
    });
    setShowLogDialog(false);
    toast({ title: "Dose logged" });
  };

  const handleAddSideEffect = () => {
    if (newSideEffect.name) {
      setLogForm({
        ...logForm,
        sideEffects: [...logForm.sideEffects, { name: newSideEffect.name, severity: newSideEffect.severity }],
      });
      setNewSideEffect({ name: '', severity: 3 });
    }
  };

  const handleGenerateSummary = () => {
    const startDate = subDays(today, summaryForm.daysBack);
    const questions = summaryForm.questions.filter(q => q.trim());
    
    const summaryId = generateSummary(
      summaryForm.title,
      startDate,
      today,
      questions
    );

    toast({ title: "Summary generated" });
    setShowSummaryDialog(false);
  };

  const handleExportSummary = (id: string) => {
    const text = exportSummary(id);
    navigator.clipboard.writeText(text);
    toast({ title: "Summary copied to clipboard" });
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-medication-title">
            <Pill className="h-6 w-6" />
            My Meds
          </h1>
          <p className="text-muted-foreground">Keep notes on what you're taking and how it's going. No pressure.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowAddMedDialog(true)} data-testid="button-add-medication">
            <Plus className="h-4 w-4 mr-1" />
            Add Medication
          </Button>
          <Button onClick={() => setShowLogDialog(true)} data-testid="button-log-dose">
            <Clock className="h-4 w-4 mr-1" />
            Log Dose
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="log" data-testid="tab-log">Daily Log</TabsTrigger>
          <TabsTrigger value="medications" data-testid="tab-medications">Medications</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Insights</TabsTrigger>
          <TabsTrigger value="summaries" data-testid="tab-summaries">Summaries</TabsTrigger>
        </TabsList>

        <TabsContent value="log" className="space-y-4 mt-4">
          {activeMedications.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Pill className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">No medications added yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your medications to start tracking doses and effects.
                </p>
                <Button onClick={() => setShowAddMedDialog(true)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Medication
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeMedications.map(med => {
                  const todayLogs = logs.filter(l => 
                    l.medicationId === med.id && 
                    format(new Date(l.date), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
                  );
                  return (
                    <Card key={med.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-medium">{med.name}</CardTitle>
                          {todayLogs.length > 0 && (
                            <Badge variant="secondary" className="text-green-600">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Taken
                            </Badge>
                          )}
                        </div>
                        <CardDescription>{med.dosage} • {med.frequency}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setLogForm({ ...logForm, medicationId: med.id, doseTaken: med.dosage });
                            setShowLogDialog(true);
                          }}
                          data-testid={`button-log-${med.id}`}
                        >
                          <Clock className="h-4 w-4 mr-1" />
                          Log Dose
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Recent Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentLogs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No logs yet</p>
                  ) : (
                    <div className="space-y-2">
                      {recentLogs.map(log => (
                        <div 
                          key={log.id}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50"
                        >
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{log.medicationName}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(log.date), 'MMM d')} at {log.time}
                            </span>
                            {log.missedDose && (
                              <Badge variant="destructive" className="text-xs">Missed</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {log.perceivedImpact && (
                              <>
                                <span>Focus: {log.perceivedImpact.focus}</span>
                                <span>Energy: {log.perceivedImpact.energy}</span>
                              </>
                            )}
                            {log.sideEffects && log.sideEffects.length > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                {log.sideEffects.length} side effects
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="medications" className="space-y-4 mt-4">
          {medications.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No medications added yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {medications.map(med => (
                <Card key={med.id} className={!med.isActive ? 'opacity-60' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{med.name}</span>
                          <Badge variant={med.isActive ? 'default' : 'secondary'}>
                            {med.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</p>
                        {med.prescribedFor && (
                          <p className="text-xs text-muted-foreground mt-1">For: {med.prescribedFor}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => updateMedication(med.id, { isActive: !med.isActive })}
                          data-testid={`button-toggle-${med.id}`}
                        >
                          {med.isActive ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            deleteMedication(med.id);
                            toast({ title: "Medication deleted" });
                          }}
                          data-testid={`button-delete-${med.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-4 mt-4">
          <Card>
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-2">Pattern Detection</h3>
              <p className="text-sm text-muted-foreground">
                As you log more entries, patterns about timing, effectiveness, 
                and side effects will appear here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summaries" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowSummaryDialog(true)} data-testid="button-generate-summary">
              <FileText className="h-4 w-4 mr-1" />
              Generate Summary
            </Button>
          </div>

          {summaries.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">No summaries yet</h3>
                <p className="text-sm text-muted-foreground">
                  Generate a summary to share with your prescriber.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {summaries.map(summary => (
                <Card key={summary.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{summary.title}</CardTitle>
                      <Badge variant="outline">
                        {format(new Date(summary.generatedAt), 'MMM d, yyyy')}
                      </Badge>
                    </div>
                    <CardDescription>
                      {format(new Date(summary.dateRange.start), 'MMM d')} - {format(new Date(summary.dateRange.end), 'MMM d, yyyy')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-1">
                      <p><strong>Medications:</strong> {summary.medications.join(', ') || 'None'}</p>
                      <p><strong>Side Effects:</strong> {summary.sideEffectsSummary}</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportSummary(summary.id)}
                      data-testid={`button-export-${summary.id}`}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy to Clipboard
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showAddMedDialog} onOpenChange={setShowAddMedDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Medication</DialogTitle>
            <DialogDescription>
              Add a medication to track doses and effects
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Medication Name *</Label>
              <Input
                value={medForm.name}
                onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
                placeholder="e.g., Adderall XR"
                data-testid="input-med-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Dosage</Label>
                <Input
                  value={medForm.dosage}
                  onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })}
                  placeholder="e.g., 20mg"
                  data-testid="input-med-dosage"
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select
                  value={medForm.frequency}
                  onValueChange={(v) => setMedForm({ ...medForm, frequency: v })}
                >
                  <SelectTrigger data-testid="select-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="once daily">Once daily</SelectItem>
                    <SelectItem value="twice daily">Twice daily</SelectItem>
                    <SelectItem value="three times daily">Three times daily</SelectItem>
                    <SelectItem value="as needed">As needed</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Prescribed For</Label>
              <Input
                value={medForm.prescribedFor}
                onChange={(e) => setMedForm({ ...medForm, prescribedFor: e.target.value })}
                placeholder="e.g., ADHD, anxiety"
                data-testid="input-med-prescribed-for"
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={medForm.notes}
                onChange={(e) => setMedForm({ ...medForm, notes: e.target.value })}
                placeholder="Any additional notes..."
                rows={2}
                data-testid="textarea-med-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddMedication} data-testid="button-save-medication">
              Add Medication
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Log Dose</DialogTitle>
            <DialogDescription>
              Record when you took your medication
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Medication *</Label>
              <Select
                value={logForm.medicationId}
                onValueChange={(v) => {
                  const med = medications.find(m => m.id === v);
                  setLogForm({ ...logForm, medicationId: v, doseTaken: med?.dosage || '' });
                }}
              >
                <SelectTrigger data-testid="select-log-medication">
                  <SelectValue placeholder="Select medication" />
                </SelectTrigger>
                <SelectContent>
                  {activeMedications.map(med => (
                    <SelectItem key={med.id} value={med.id}>{med.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={logForm.time}
                  onChange={(e) => setLogForm({ ...logForm, time: e.target.value })}
                  data-testid="input-log-time"
                />
              </div>
              <div className="space-y-2">
                <Label>Dose Taken</Label>
                <Input
                  value={logForm.doseTaken}
                  onChange={(e) => setLogForm({ ...logForm, doseTaken: e.target.value })}
                  placeholder="e.g., 20mg"
                  data-testid="input-log-dose"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="withFood"
                  checked={logForm.withFood}
                  onCheckedChange={(c) => setLogForm({ ...logForm, withFood: !!c })}
                />
                <Label htmlFor="withFood">Taken with food</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="missedDose"
                  checked={logForm.missedDose}
                  onCheckedChange={(c) => setLogForm({ ...logForm, missedDose: !!c })}
                />
                <Label htmlFor="missedDose">Missed dose</Label>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label>Perceived Impact (1-5)</Label>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Focus</span>
                  <span className="text-sm text-muted-foreground">{logForm.focus}</span>
                </div>
                <Slider
                  value={[logForm.focus]}
                  onValueChange={([v]) => setLogForm({ ...logForm, focus: v })}
                  min={1}
                  max={5}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Energy</span>
                  <span className="text-sm text-muted-foreground">{logForm.energy}</span>
                </div>
                <Slider
                  value={[logForm.energy]}
                  onValueChange={([v]) => setLogForm({ ...logForm, energy: v })}
                  min={1}
                  max={5}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Mood</span>
                  <span className="text-sm text-muted-foreground">{logForm.mood}</span>
                </div>
                <Slider
                  value={[logForm.mood]}
                  onValueChange={([v]) => setLogForm({ ...logForm, mood: v })}
                  min={1}
                  max={5}
                  step={1}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Side Effects</Label>
              <div className="flex gap-2">
                <Input
                  value={newSideEffect.name}
                  onChange={(e) => setNewSideEffect({ ...newSideEffect, name: e.target.value })}
                  placeholder="e.g., headache"
                  className="flex-1"
                />
                <Select
                  value={String(newSideEffect.severity)}
                  onValueChange={(v) => setNewSideEffect({ ...newSideEffect, severity: parseInt(v) as 1|2|3|4|5 })}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={handleAddSideEffect}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {logForm.sideEffects.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {logForm.sideEffects.map((se, i) => (
                    <Badge key={i} variant="secondary">
                      {se.name} ({se.severity})
                      <button
                        className="ml-1"
                        onClick={() => setLogForm({
                          ...logForm,
                          sideEffects: logForm.sideEffects.filter((_, idx) => idx !== i),
                        })}
                      >
                        <XCircle className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={logForm.notes}
                onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                placeholder="Any observations..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleLogDose} data-testid="button-save-log">
              Log Dose
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Prescriber Summary</DialogTitle>
            <DialogDescription>
              Create a summary of your medication tracking to share with your prescriber
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Summary Title</Label>
              <Input
                value={summaryForm.title}
                onChange={(e) => setSummaryForm({ ...summaryForm, title: e.target.value })}
                data-testid="input-summary-title"
              />
            </div>
            <div className="space-y-2">
              <Label>Time Period</Label>
              <Select
                value={String(summaryForm.daysBack)}
                onValueChange={(v) => setSummaryForm({ ...summaryForm, daysBack: parseInt(v) })}
              >
                <SelectTrigger data-testid="select-summary-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="14">Last 14 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="60">Last 60 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Questions for Prescriber</Label>
              {summaryForm.questions.map((q, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={q}
                    onChange={(e) => {
                      const newQuestions = [...summaryForm.questions];
                      newQuestions[i] = e.target.value;
                      setSummaryForm({ ...summaryForm, questions: newQuestions });
                    }}
                    placeholder={`Question ${i + 1}`}
                  />
                  {i === summaryForm.questions.length - 1 && (
                    <Button
                      variant="outline"
                      onClick={() => setSummaryForm({
                        ...summaryForm,
                        questions: [...summaryForm.questions, ''],
                      })}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleGenerateSummary} data-testid="button-create-summary">
              Generate Summary
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
