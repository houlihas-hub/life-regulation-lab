import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Zap, 
  Clock, 
  Settings, 
  Trash2, 
  Play, 
  Pause, 
  AlertTriangle,
  Brain,
  Activity,
  Moon,
  Battery,
  MapPin,
  User,
  Sparkles,
  History
} from 'lucide-react';
import { useAutomations, AutomationTriggerType, AutomationActionType, Automation } from '@/hooks/use-data';
import { format } from 'date-fns';

const triggerOptions: { value: AutomationTriggerType; label: string; icon: any; description: string }[] = [
  { value: 'context-change', label: 'Context Change', icon: MapPin, description: 'When you switch contexts' },
  { value: 'capacity-low', label: 'Low Capacity', icon: Battery, description: 'When capacity drops below threshold' },
  { value: 'capacity-high', label: 'High Capacity', icon: Activity, description: 'When capacity is good' },
  { value: 'cycle-phase', label: 'Cycle Phase', icon: Moon, description: 'Based on menstrual cycle phase' },
  { value: 'time-of-day', label: 'Time of Day', icon: Clock, description: 'At specific times' },
  { value: 'wearable-metric', label: 'Wearable Data', icon: Activity, description: 'Based on wearable metrics' },
  { value: 'persona-active', label: 'Active Persona', icon: User, description: 'When specific persona is active' },
  { value: 'shutdown-risk', label: 'Shutdown Risk', icon: AlertTriangle, description: 'When shutdown risk is detected' },
  { value: 'sensory-high', label: 'High Sensory Load', icon: Brain, description: 'When sensory load is high' },
  { value: 'manual', label: 'Manual Trigger', icon: Play, description: 'Triggered manually by you' },
];

const actionOptions: { value: AutomationActionType; label: string; description: string }[] = [
  { value: 'suggest-routine', label: 'Suggest Routine', description: 'Offer a helpful routine' },
  { value: 'suggest-protocol', label: 'Suggest Protocol', description: 'Recommend a regulation protocol' },
  { value: 'suggest-grounding', label: 'Suggest Grounding', description: 'Prompt grounding exercise' },
  { value: 'suggest-break', label: 'Suggest Break', description: 'Recommend taking a break' },
  { value: 'suggest-sensory-pacing', label: 'Suggest Sensory Pacing', description: 'Pace sensory activities' },
  { value: 'show-notification', label: 'Show Notification', description: 'Display a gentle reminder' },
  { value: 'log-reminder', label: 'Log Reminder', description: 'Remind to log current state' },
];

export default function AutomationBuilder() {
  const {
    automations,
    activeAutomations,
    logs,
    addAutomation,
    updateAutomation,
    deleteAutomation,
    toggleAutomation,
    getDefaultTemplates,
  } = useAutomations();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState<AutomationTriggerType>('manual');
  const [selectedAction, setSelectedAction] = useState<AutomationActionType>('suggest-routine');
  const [newAutomation, setNewAutomation] = useState({
    name: '',
    description: '',
    cooldownMinutes: 60,
  });

  const handleCreateAutomation = () => {
    if (!newAutomation.name) return;

    addAutomation({
      name: newAutomation.name,
      description: newAutomation.description,
      enabled: false,
      triggers: [{ type: selectedTrigger, conditions: {} }],
      actions: [{ type: selectedAction, params: {}, optional: true }],
      cooldownMinutes: newAutomation.cooldownMinutes,
      isTemplate: false,
    });

    setNewAutomation({ name: '', description: '', cooldownMinutes: 60 });
    setShowCreateDialog(false);
  };

  const handleAddTemplate = (template: Omit<Automation, 'id' | 'createdAt'>) => {
    addAutomation({ ...template, isTemplate: false });
  };

  const defaultTemplates = getDefaultTemplates();

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'grounding': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'shutdown-prevention': return 'bg-red-500/10 text-red-700 dark:text-red-400';
      case 'sensory-pacing': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'routine': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Zap className="h-6 w-6 text-primary" />
            Automation Builder
          </h1>
          <p className="text-muted-foreground mt-1">
            Create optional suggestions that trigger based on your patterns (never automatic actions)
          </p>
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-automation">
              <Plus className="h-4 w-4 mr-2" />
              Create Automation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Automation</DialogTitle>
              <DialogDescription>
                Set up a suggestion that triggers based on your conditions
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Automation Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Morning Check-in"
                  value={newAutomation.name}
                  onChange={(e) => setNewAutomation({ ...newAutomation, name: e.target.value })}
                  data-testid="input-automation-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="What does this automation do?"
                  value={newAutomation.description}
                  onChange={(e) => setNewAutomation({ ...newAutomation, description: e.target.value })}
                  data-testid="input-automation-description"
                />
              </div>

              <div className="space-y-2">
                <Label>Trigger When</Label>
                <Select value={selectedTrigger} onValueChange={(v) => setSelectedTrigger(v as AutomationTriggerType)}>
                  <SelectTrigger data-testid="select-trigger">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {triggerOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <opt.icon className="h-4 w-4" />
                          {opt.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Then Suggest</Label>
                <Select value={selectedAction} onValueChange={(v) => setSelectedAction(v as AutomationActionType)}>
                  <SelectTrigger data-testid="select-action">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actionOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cooldown">Cooldown (minutes)</Label>
                <Input
                  id="cooldown"
                  type="number"
                  min={5}
                  value={newAutomation.cooldownMinutes}
                  onChange={(e) => setNewAutomation({ ...newAutomation, cooldownMinutes: parseInt(e.target.value) || 60 })}
                  data-testid="input-cooldown"
                />
                <p className="text-xs text-muted-foreground">
                  Minimum time between triggers
                </p>
              </div>

              <Button 
                onClick={handleCreateAutomation} 
                className="w-full"
                disabled={!newAutomation.name}
                data-testid="button-save-automation"
              >
                Create Automation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-amber-500/10 border-amber-500/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">Safety First</p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                All automations are optional suggestions only. Nothing happens automatically without your explicit choice.
                You control everything.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="automations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="automations" data-testid="tab-automations">
            My Automations ({automations.filter(a => !a.isTemplate).length})
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            Templates
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="automations" className="space-y-4">
          {automations.filter(a => !a.isTemplate).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No automations yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Create one from scratch or use a template to get started
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {automations.filter(a => !a.isTemplate).map((automation) => (
                <Card key={automation.id} data-testid={`card-automation-${automation.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {automation.enabled ? (
                            <Play className="h-4 w-4 text-green-500" />
                          ) : (
                            <Pause className="h-4 w-4 text-muted-foreground" />
                          )}
                          {automation.name}
                        </CardTitle>
                        {automation.description && (
                          <CardDescription className="mt-1">{automation.description}</CardDescription>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={automation.enabled}
                          onCheckedChange={() => toggleAutomation(automation.id)}
                          data-testid={`switch-automation-${automation.id}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteAutomation(automation.id)}
                          data-testid={`button-delete-${automation.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Trigger:</span>
                        <Badge variant="outline">
                          {triggerOptions.find(t => t.value === automation.triggers[0]?.type)?.label || 'Unknown'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Action:</span>
                        <Badge variant="outline">
                          {actionOptions.find(a => a.value === automation.actions[0]?.type)?.label || 'Unknown'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          {automation.cooldownMinutes}min cooldown
                        </span>
                      </div>
                      {automation.lastTriggeredAt && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <History className="h-4 w-4" />
                          Last: {format(new Date(automation.lastTriggeredAt), 'MMM d, h:mm a')}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <p className="text-muted-foreground">
            Pre-built automations you can add and customize
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {defaultTemplates.map((template, index) => (
              <Card key={index} className="hover-elevate" data-testid={`card-template-${index}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </div>
                    <Badge className={getCategoryColor(template.templateCategory)}>
                      {template.templateCategory}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {triggerOptions.find(t => t.value === template.triggers[0]?.type)?.label} →{' '}
                      {actionOptions.find(a => a.value === template.actions[0]?.type)?.label}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddTemplate(template)}
                      data-testid={`button-add-template-${index}`}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {logs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No automation history yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Triggered automations will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {logs.slice(0, 20).map((log) => (
                <Card key={log.id} data-testid={`card-log-${log.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium">{log.automationName}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(log.triggeredAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {triggerOptions.find(t => t.value === log.triggerType)?.label}
                        </Badge>
                        {log.userResponse && (
                          <Badge 
                            className={
                              log.userResponse === 'accepted' 
                                ? 'bg-green-500/10 text-green-700' 
                                : log.userResponse === 'dismissed'
                                ? 'bg-red-500/10 text-red-700'
                                : 'bg-yellow-500/10 text-yellow-700'
                            }
                          >
                            {log.userResponse}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Active Automations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeAutomations.length === 0 ? (
            <p className="text-muted-foreground text-sm">No automations are currently active</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {activeAutomations.map((a) => (
                <Badge key={a.id} variant="secondary" className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  {a.name}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
