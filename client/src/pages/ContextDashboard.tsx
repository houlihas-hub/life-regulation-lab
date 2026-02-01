import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Home, 
  Briefcase, 
  Plane, 
  Users, 
  Battery, 
  AlertTriangle,
  MapPin,
  Plus,
  Settings,
  Zap,
  Lightbulb,
  Activity,
  Calendar,
  Shield,
  Eye,
  EyeOff,
  Clock,
  TrendingUp,
  Heart
} from "lucide-react";
import { ContextSelector, ContextBadge } from "@/components/ContextSelector";
import { CapacityEstimator } from "@/components/CapacityEstimator";
import { 
  useContexts, 
  useRoutines, 
  useProtocols,
  useCapacityEstimates,
  useBodyFactors,
  UserContext,
  ContextType,
  RiskLevel
} from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const CONTEXT_ICONS: Record<ContextType | string, typeof Home> = {
  home: Home,
  work: Briefcase,
  travel: Plane,
  social: Users,
  recovery: Battery,
  "shutdown-risk": AlertTriangle,
  custom: MapPin,
};

const CONTEXT_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  blue: { bg: "bg-blue-50 dark:bg-blue-950/30", border: "border-blue-200 dark:border-blue-800", text: "text-blue-700 dark:text-blue-300" },
  slate: { bg: "bg-slate-50 dark:bg-slate-900/30", border: "border-slate-200 dark:border-slate-700", text: "text-slate-700 dark:text-slate-300" },
  amber: { bg: "bg-amber-50 dark:bg-amber-950/30", border: "border-amber-200 dark:border-amber-800", text: "text-amber-700 dark:text-amber-300" },
  purple: { bg: "bg-purple-50 dark:bg-purple-950/30", border: "border-purple-200 dark:border-purple-800", text: "text-purple-700 dark:text-purple-300" },
  green: { bg: "bg-green-50 dark:bg-green-950/30", border: "border-green-200 dark:border-green-800", text: "text-green-700 dark:text-green-300" },
  red: { bg: "bg-red-50 dark:bg-red-950/30", border: "border-red-200 dark:border-red-800", text: "text-red-700 dark:text-red-300" },
};

const RISK_STYLES: Record<RiskLevel, { bg: string; text: string; icon: string }> = {
  low: { bg: "bg-green-100 dark:bg-green-950", text: "text-green-700 dark:text-green-300", icon: "text-green-500" },
  moderate: { bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300", icon: "text-amber-500" },
  high: { bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", icon: "text-orange-500" },
  critical: { bg: "bg-red-100 dark:bg-red-950", text: "text-red-700 dark:text-red-300", icon: "text-red-500" },
};

const AVAILABLE_COLORS = ["blue", "slate", "amber", "purple", "green", "red"];
const AVAILABLE_ICONS = ["Home", "Briefcase", "Plane", "Users", "Battery", "AlertTriangle", "MapPin", "Heart", "Zap", "Shield"];

export default function ContextDashboard() {
  const [showCapacityCheck, setShowCapacityCheck] = useState(false);
  const [showCreateContext, setShowCreateContext] = useState(false);
  
  const { contexts, activeContext, setActiveContext, addContext, updateContext } = useContexts();
  const { routines, getSuggestedRoutines } = useRoutines();
  const { protocols } = useProtocols();
  const { getLatestEstimate, getAverageCapacity } = useCapacityEstimates();
  const { getTodayEntry } = useBodyFactors();

  const latestCapacity = getLatestEstimate();
  const avgCapacity = getAverageCapacity(7);
  const todayFactors = getTodayEntry();

  // Get context-specific routines
  const contextRoutines = activeContext
    ? routines.filter(r => 
        activeContext.defaultRoutineIds.includes(r.id) || 
        activeContext.overlay.prioritizedRoutineIds.includes(r.id)
      )
    : [];

  // Get suggested routines based on capacity
  const suggestedRoutines = getSuggestedRoutines(latestCapacity?.overallCapacity);

  // Sensory context from body factors
  const sensoryLoad = todayFactors?.sensoryLoad || 3;
  const highSensoryWarning = sensoryLoad >= 4;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Context Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Adapt your tools and suggestions to your current environment
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ContextBadge />
          <Link href="/context/settings">
            <Button variant="outline" size="sm" data-testid="button-context-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowCapacityCheck(true)}
            data-testid="button-quick-capacity"
          >
            <Activity className="h-4 w-4 mr-1" />
            Capacity
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Context Selector & Active Context */}
        <div className="space-y-6">
          <ContextSelector onCreateNew={() => setShowCreateContext(true)} />

          {/* Risk Factors - respects showRiskFactors toggle */}
          {activeContext && (activeContext.overlay?.showRiskFactors !== false) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Risk Factors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={cn(
                  "p-3 rounded-lg mb-3",
                  RISK_STYLES[activeContext.riskLevel].bg
                )}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={cn("h-4 w-4", RISK_STYLES[activeContext.riskLevel].icon)} />
                    <span className={cn("text-sm font-medium", RISK_STYLES[activeContext.riskLevel].text)}>
                      {activeContext.riskLevel.charAt(0).toUpperCase() + activeContext.riskLevel.slice(1)} Risk Level
                    </span>
                  </div>
                </div>
                {activeContext.riskFactors.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {activeContext.riskFactors.map((factor, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {factor}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No risk factors defined</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Sensory Warnings - respects showSensoryWarnings toggle */}
          {activeContext?.overlay?.sensoryWarnings && 
           activeContext.overlay.sensoryWarnings.length > 0 && 
           (activeContext.overlay?.showSensoryWarnings !== false) && (
            <Card className={cn(
              "border-amber-200 dark:border-amber-800",
              highSensoryWarning && "bg-amber-50 dark:bg-amber-950/20"
            )}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <Eye className="h-4 w-4" />
                  Sensory Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {activeContext.overlay.sensoryWarnings.map((warning, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-500" />
                      {warning}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Middle Column - Capacity & Suggested Routines */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Current Capacity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {latestCapacity ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold">{latestCapacity.overallCapacity.toFixed(1)}</span>
                    <span className="text-sm text-muted-foreground">/ 5</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div>
                      <div className="font-medium">{latestCapacity.energy}</div>
                      <div className="text-muted-foreground">Energy</div>
                    </div>
                    <div>
                      <div className="font-medium">{latestCapacity.sensoryLoad}</div>
                      <div className="text-muted-foreground">Sensory</div>
                    </div>
                    <div>
                      <div className="font-medium">{latestCapacity.cognitiveBandwidth}</div>
                      <div className="text-muted-foreground">Cognitive</div>
                    </div>
                    <div>
                      <div className="font-medium">{latestCapacity.emotionalCapacity}</div>
                      <div className="text-muted-foreground">Emotional</div>
                    </div>
                  </div>
                  {avgCapacity && (
                    <div className="pt-2 border-t text-sm text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      7-day avg: {avgCapacity.toFixed(1)}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No capacity check today</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2"
                    onClick={() => setShowCapacityCheck(true)}
                    data-testid="button-do-capacity-check"
                  >
                    Check now
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Suggested Routines
              </CardTitle>
              <CardDescription>Based on time and capacity</CardDescription>
            </CardHeader>
            <CardContent>
              {suggestedRoutines.length > 0 ? (
                <div className="space-y-2">
                  {suggestedRoutines.map(routine => (
                    <Link key={routine.id} href="/rhythm">
                      <div 
                        className="p-3 rounded-lg border hover-elevate cursor-pointer"
                        data-testid={`link-routine-${routine.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{routine.name}</span>
                          {routine.estimatedDuration && (
                            <Badge variant="secondary" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {routine.estimatedDuration}m
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {routine.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No routines suggested for current time/capacity
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Context-Specific Content */}
        <div className="space-y-6">
          {activeContext && contextRoutines.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  {activeContext.name} Routines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {contextRoutines.map(routine => (
                    <Link key={routine.id} href="/rhythm">
                      <div 
                        className="p-2 rounded border hover-elevate cursor-pointer"
                        data-testid={`link-context-routine-${routine.id}`}
                      >
                        <span className="text-sm font-medium">{routine.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeContext && activeContext.insights.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Context Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {activeContext.insights.map((insight, i) => (
                    <li key={i} className="text-sm p-2 rounded bg-muted/50">
                      {insight}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {activeContext?.overlay.suggestionsEnabled && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Context Suggestions
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">Optional</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Suggestions are tailored to your {activeContext.name.toLowerCase()} context.
                </p>
                <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <span className="text-sm">Show suggestions</span>
                  <Switch 
                    checked={activeContext.overlay.suggestionsEnabled}
                    onCheckedChange={(enabled) => {
                      updateContext(activeContext.id, {
                        overlay: { ...activeContext.overlay, suggestionsEnabled: enabled }
                      });
                    }}
                    data-testid="switch-context-suggestions"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/contexts/settings">
                <Button variant="outline" className="w-full justify-start" data-testid="button-context-settings">
                  <Settings className="h-4 w-4 mr-2" />
                  Context Settings
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setShowCreateContext(true)}
                data-testid="button-create-new-context"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Custom Context
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Capacity Check Dialog */}
      <Dialog open={showCapacityCheck} onOpenChange={setShowCapacityCheck}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Capacity Check</DialogTitle>
            <DialogDescription>
              How are you doing right now?
            </DialogDescription>
          </DialogHeader>
          <CapacityEstimator 
            compact 
            onComplete={() => setShowCapacityCheck(false)} 
          />
        </DialogContent>
      </Dialog>

      {/* Create Context Dialog */}
      <CreateContextDialog 
        open={showCreateContext} 
        onOpenChange={setShowCreateContext}
        onSave={(data) => {
          addContext(data);
          setShowCreateContext(false);
        }}
      />
    </div>
  );
}

interface CreateContextDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: Omit<UserContext, "id" | "createdAt" | "overlay" | "isBuiltIn">) => void;
}

function CreateContextDialog({ open, onOpenChange, onSave }: CreateContextDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("MapPin");
  const [color, setColor] = useState("blue");
  const [capacityLevel, setCapacityLevel] = useState<"low" | "medium" | "high">("medium");

  const handleSave = () => {
    if (!name.trim()) return;
    
    onSave({
      name: name.trim(),
      type: "custom",
      description: description.trim(),
      icon,
      color,
      defaultRoutineIds: [],
      defaultPackIds: [],
      defaultCapacityLevel: capacityLevel,
      riskFactors: [],
      riskLevel: "low",
      insights: [],
      notes: "",
      isActive: false,
    });

    // Reset form
    setName("");
    setDescription("");
    setIcon("MapPin");
    setColor("blue");
    setCapacityLevel("medium");
  };

  const IconComponent = CONTEXT_ICONS[icon as ContextType] || MapPin;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Custom Context</DialogTitle>
          <DialogDescription>
            Add a new context for a specific environment or situation
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input 
              placeholder="e.g., Coffee Shop, Parents' House" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-context-name"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea 
              placeholder="Brief description of this context..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              data-testid="input-context-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Icon</label>
              <Select value={icon} onValueChange={setIcon}>
                <SelectTrigger data-testid="select-context-icon">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4" />
                      {icon}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_ICONS.map(i => {
                    const Ic = CONTEXT_ICONS[i.toLowerCase() as ContextType] || MapPin;
                    return (
                      <SelectItem key={i} value={i}>
                        <div className="flex items-center gap-2">
                          <Ic className="h-4 w-4" />
                          {i}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Color</label>
              <Select value={color} onValueChange={setColor}>
                <SelectTrigger data-testid="select-context-color">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <div className={cn("w-4 h-4 rounded", `bg-${color}-500`)} />
                      {color}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_COLORS.map(c => (
                    <SelectItem key={c} value={c}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-4 h-4 rounded", `bg-${c}-500`)} />
                        {c}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Default Capacity Level</label>
            <Select value={capacityLevel} onValueChange={(v) => setCapacityLevel(v as "low" | "medium" | "high")}>
              <SelectTrigger data-testid="select-context-capacity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low Capacity</SelectItem>
                <SelectItem value="medium">Medium Capacity</SelectItem>
                <SelectItem value="high">High Capacity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()} data-testid="button-save-context">
            Create Context
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
