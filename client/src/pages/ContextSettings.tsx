import { useState } from "react";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  MapPin, 
  Home, 
  Briefcase, 
  Plane, 
  Users, 
  Heart, 
  AlertTriangle,
  Palette,
  Settings,
  Plus,
  Trash2,
  Save,
  Eye,
  EyeOff,
  Star,
  Filter
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useContexts, useRoutines, useProtocolPacks, UserContext, ContextType } from "@/hooks/use-data";
import { ContextBadge } from "@/components/ContextSelector";

const CONTEXT_ICONS: Record<ContextType, any> = {
  home: Home,
  work: Briefcase,
  travel: Plane,
  social: Users,
  recovery: Heart,
  'shutdown-risk': AlertTriangle,
  custom: MapPin,
};

const CONTEXT_COLORS = [
  { value: 'blue', label: 'Blue', class: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  { value: 'slate', label: 'Slate', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800/40 dark:text-slate-300' },
  { value: 'amber', label: 'Amber', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  { value: 'purple', label: 'Purple', class: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
  { value: 'green', label: 'Green', class: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
  { value: 'red', label: 'Red', class: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  { value: 'pink', label: 'Pink', class: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' },
  { value: 'teal', label: 'Teal', class: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300' },
];

const CAPACITY_LEVELS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export default function ContextSettings() {
  const { contexts, updateContext, deleteContext, activeContext, setActiveContext } = useContexts();
  const { routines } = useRoutines();
  const { packs } = useProtocolPacks();
  
  const [editingContext, setEditingContext] = useState<UserContext | null>(null);
  const [editForm, setEditForm] = useState<Partial<UserContext>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contextToDelete, setContextToDelete] = useState<UserContext | null>(null);

  const handleEditContext = (context: UserContext) => {
    setEditingContext(context);
    // Ensure overlay has all required fields with defaults
    const defaultOverlay = {
      id: context.overlay?.id || `overlay-${context.id}`,
      contextId: context.id,
      prioritizedRoutineIds: context.overlay?.prioritizedRoutineIds || [],
      prioritizedProtocolIds: context.overlay?.prioritizedProtocolIds || [],
      prioritizedExperimentIds: context.overlay?.prioritizedExperimentIds || [],
      prioritizedOMSectionIds: context.overlay?.prioritizedOMSectionIds || [],
      prioritizedPackIds: context.overlay?.prioritizedPackIds || [],
      hiddenRoutineIds: context.overlay?.hiddenRoutineIds || [],
      hiddenProtocolIds: context.overlay?.hiddenProtocolIds || [],
      hiddenExperimentIds: context.overlay?.hiddenExperimentIds || [],
      hiddenOMSectionIds: context.overlay?.hiddenOMSectionIds || [],
      hiddenPackIds: context.overlay?.hiddenPackIds || [],
      defaultSensoryContext: context.overlay?.defaultSensoryContext || 'moderate',
      sensoryWarnings: context.overlay?.sensoryWarnings || [],
      suggestionsEnabled: context.overlay?.suggestionsEnabled ?? true,
      showSensoryWarnings: context.overlay?.showSensoryWarnings ?? true,
      showRiskFactors: context.overlay?.showRiskFactors ?? true,
    };
    setEditForm({ ...context, overlay: defaultOverlay });
  };

  const handleSaveContext = () => {
    if (editingContext && editForm) {
      updateContext(editingContext.id, editForm);
      setEditingContext(null);
      setEditForm({});
    }
  };

  const handleDeleteContext = (context: UserContext) => {
    setContextToDelete(context);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteContext = () => {
    if (contextToDelete) {
      deleteContext(contextToDelete.id);
      setDeleteDialogOpen(false);
      setContextToDelete(null);
    }
  };

  const toggleRoutinePrioritized = (routineId: string) => {
    if (!editForm.overlay) return;
    const currentPrioritized = editForm.overlay.prioritizedRoutineIds || [];
    const newPrioritized = currentPrioritized.includes(routineId)
      ? currentPrioritized.filter(id => id !== routineId)
      : [...currentPrioritized, routineId];
    setEditForm({
      ...editForm,
      overlay: { ...editForm.overlay, prioritizedRoutineIds: newPrioritized }
    });
  };

  const toggleRoutineHidden = (routineId: string) => {
    if (!editForm.overlay) return;
    const currentHidden = editForm.overlay.hiddenRoutineIds || [];
    const newHidden = currentHidden.includes(routineId)
      ? currentHidden.filter(id => id !== routineId)
      : [...currentHidden, routineId];
    setEditForm({
      ...editForm,
      overlay: { ...editForm.overlay, hiddenRoutineIds: newHidden }
    });
  };

  const togglePackPrioritized = (packId: string) => {
    if (!editForm.overlay) return;
    const currentPrioritized = editForm.overlay.prioritizedPackIds || [];
    const newPrioritized = currentPrioritized.includes(packId)
      ? currentPrioritized.filter(id => id !== packId)
      : [...currentPrioritized, packId];
    setEditForm({
      ...editForm,
      overlay: { ...editForm.overlay, prioritizedPackIds: newPrioritized }
    });
  };

  const togglePackHidden = (packId: string) => {
    if (!editForm.overlay) return;
    const currentHidden = editForm.overlay.hiddenPackIds || [];
    const newHidden = currentHidden.includes(packId)
      ? currentHidden.filter(id => id !== packId)
      : [...currentHidden, packId];
    setEditForm({
      ...editForm,
      overlay: { ...editForm.overlay, hiddenPackIds: newHidden }
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/context" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Context Settings</h1>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">Customize your context profiles</p>
            <ContextBadge />
          </div>
        </div>
        <Link href="/context">
          <Button data-testid="button-new-context">
            <Plus className="w-4 h-4 mr-2" />
            New Context
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {contexts.map(context => {
          const Icon = CONTEXT_ICONS[context.type] || MapPin;
          const isActive = activeContext?.id === context.id;
          const isEditing = editingContext?.id === context.id;
          
          return (
            <Card 
              key={context.id} 
              className={`${isActive ? 'ring-2 ring-primary' : ''}`}
              data-testid={`card-context-${context.id}`}
            >
              {isEditing ? (
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Editing: {context.name}</h3>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditingContext(null)} data-testid="button-cancel-edit">
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSaveContext} data-testid="button-save-context">
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                    </div>
                  </div>

                  <Tabs defaultValue="general" className="w-full">
                    <TabsList className="w-full justify-start">
                      <TabsTrigger value="general">General</TabsTrigger>
                      <TabsTrigger value="routines">Routines</TabsTrigger>
                      <TabsTrigger value="packs">Protocol Packs</TabsTrigger>
                      <TabsTrigger value="overlay">Overlay</TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="space-y-4 mt-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="context-name">Name</Label>
                          <Input
                            id="context-name"
                            value={editForm.name || ''}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            disabled={context.isBuiltIn}
                            data-testid="input-context-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="context-color">Color</Label>
                          <Select
                            value={editForm.color || 'blue'}
                            onValueChange={(value) => setEditForm({ ...editForm, color: value })}
                            disabled={context.isBuiltIn}
                          >
                            <SelectTrigger data-testid="select-context-color">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CONTEXT_COLORS.map(color => (
                                <SelectItem key={color.value} value={color.value}>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full ${color.class.split(' ')[0]}`} />
                                    {color.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="context-description">Description</Label>
                        <Textarea
                          id="context-description"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          rows={2}
                          data-testid="input-context-description"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Default Capacity Level</Label>
                          <Select
                            value={editForm.defaultCapacityLevel || 'medium'}
                            onValueChange={(value) => setEditForm({ ...editForm, defaultCapacityLevel: value as 'low' | 'medium' | 'high' })}
                          >
                            <SelectTrigger data-testid="select-capacity-level">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CAPACITY_LEVELS.map(level => (
                                <SelectItem key={level.value} value={level.value}>
                                  {level.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Risk Level</Label>
                          <Select
                            value={editForm.riskLevel || 'low'}
                            onValueChange={(value) => setEditForm({ ...editForm, riskLevel: value as any })}
                          >
                            <SelectTrigger data-testid="select-risk-level">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="moderate">Moderate</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="critical">Critical</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="routines" className="space-y-4 mt-4">
                      <p className="text-sm text-muted-foreground">
                        Prioritize or hide routines for this context. Prioritized routines appear first in suggestions.
                      </p>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {routines.map(routine => {
                          const isPrioritized = editForm.overlay?.prioritizedRoutineIds?.includes(routine.id);
                          const isHidden = editForm.overlay?.hiddenRoutineIds?.includes(routine.id);
                          return (
                            <div 
                              key={routine.id}
                              className="flex items-center justify-between p-2 rounded-lg border"
                            >
                              <span className="text-sm">{routine.name}</span>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant={isPrioritized ? "default" : "ghost"}
                                  onClick={() => toggleRoutinePrioritized(routine.id)}
                                  disabled={isHidden}
                                  data-testid={`button-prioritize-routine-${routine.id}`}
                                >
                                  <Star className={`w-4 h-4 ${isPrioritized ? 'fill-current' : ''}`} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={isHidden ? "destructive" : "ghost"}
                                  onClick={() => toggleRoutineHidden(routine.id)}
                                  disabled={isPrioritized}
                                  data-testid={`button-hide-routine-${routine.id}`}
                                >
                                  {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>

                    <TabsContent value="packs" className="space-y-4 mt-4">
                      <p className="text-sm text-muted-foreground">
                        Prioritize or hide protocol packs for this context.
                      </p>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {packs.map(pack => {
                          const isPrioritized = editForm.overlay?.prioritizedPackIds?.includes(pack.id);
                          const isHidden = editForm.overlay?.hiddenPackIds?.includes(pack.id);
                          return (
                            <div 
                              key={pack.id}
                              className="flex items-center justify-between p-2 rounded-lg border"
                            >
                              <span className="text-sm">{pack.name}</span>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant={isPrioritized ? "default" : "ghost"}
                                  onClick={() => togglePackPrioritized(pack.id)}
                                  disabled={isHidden}
                                  data-testid={`button-prioritize-pack-${pack.id}`}
                                >
                                  <Star className={`w-4 h-4 ${isPrioritized ? 'fill-current' : ''}`} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={isHidden ? "destructive" : "ghost"}
                                  onClick={() => togglePackHidden(pack.id)}
                                  disabled={isPrioritized}
                                  data-testid={`button-hide-pack-${pack.id}`}
                                >
                                  {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>

                    <TabsContent value="overlay" className="space-y-4 mt-4">
                      <p className="text-sm text-muted-foreground">
                        Configure how suggestions and tools adapt in this context.
                      </p>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div>
                            <Label>Enable Suggestions</Label>
                            <p className="text-xs text-muted-foreground">Show context-aware suggestions</p>
                          </div>
                          <Switch
                            checked={editForm.overlay?.suggestionsEnabled ?? true}
                            onCheckedChange={(checked) => setEditForm({
                              ...editForm,
                              overlay: { ...editForm.overlay!, suggestionsEnabled: checked }
                            })}
                            data-testid="switch-suggestions"
                          />
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div>
                            <Label>Show Sensory Warnings</Label>
                            <p className="text-xs text-muted-foreground">Display sensory load alerts</p>
                          </div>
                          <Switch
                            checked={editForm.overlay?.showSensoryWarnings ?? true}
                            onCheckedChange={(checked) => setEditForm({
                              ...editForm,
                              overlay: { ...editForm.overlay!, showSensoryWarnings: checked }
                            })}
                            data-testid="switch-sensory-warnings"
                          />
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div>
                            <Label>Show Risk Factors</Label>
                            <p className="text-xs text-muted-foreground">Display risk indicators</p>
                          </div>
                          <Switch
                            checked={editForm.overlay?.showRiskFactors ?? true}
                            onCheckedChange={(checked) => setEditForm({
                              ...editForm,
                              overlay: { ...editForm.overlay!, showRiskFactors: checked }
                            })}
                            data-testid="switch-risk-factors"
                          />
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              ) : (
                <>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${CONTEXT_COLORS.find(c => c.value === context.color)?.class || 'bg-secondary'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            {context.name}
                            {isActive && <Badge variant="secondary" className="text-xs">Active</Badge>}
                            {context.isBuiltIn && <Badge variant="outline" className="text-xs">Built-in</Badge>}
                          </CardTitle>
                          <CardDescription>{context.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleEditContext(context)}
                          data-testid={`button-edit-context-${context.id}`}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        {!context.isBuiltIn && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDeleteContext(context)}
                            data-testid={`button-delete-context-${context.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Palette className="w-4 h-4 text-muted-foreground" />
                        <span className="capitalize">{context.color}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        <span>{context.overlay.prioritizedRoutineIds.length} prioritized routines</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                        <span>{context.overlay.hiddenRoutineIds.length} hidden routines</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                        <span className="capitalize">{context.riskLevel} risk</span>
                      </div>
                    </div>
                  </CardContent>
                </>
              )}
            </Card>
          );
        })}
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Context</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{contextToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDeleteContext} data-testid="button-confirm-delete">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
