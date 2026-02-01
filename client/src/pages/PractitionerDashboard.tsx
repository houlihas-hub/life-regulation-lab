import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  RefreshCw, 
  FileText, 
  Activity, 
  Pill, 
  Clock,
  Shield,
  CheckCircle,
  TrendingUp,
  AlertTriangle,
  Heart,
  Brain,
  Calendar,
  Moon,
  Lightbulb,
  StickyNote,
  Download,
  ChevronDown,
  ChevronUp,
  Users
} from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { usePractitionerMode } from "@/hooks/use-data";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function PractitionerModeToggle({ 
  isEnabled, 
  onToggle 
}: { 
  isEnabled: boolean; 
  onToggle: (checked: boolean) => void;
}) {
  return (
    <Card className="mb-6">
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <Label htmlFor="practitioner-mode-toggle" className="text-base font-medium">
                Practitioner Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                {isEnabled ? "Dashboard and tools are active" : "Enable to access practitioner tools"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant={isEnabled ? "default" : "secondary"}
              data-testid="badge-practitioner-status"
            >
              {isEnabled ? (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Active
                </span>
              ) : (
                "Inactive"
              )}
            </Badge>
            <Switch
              id="practitioner-mode-toggle"
              checked={isEnabled}
              onCheckedChange={onToggle}
              data-testid="switch-practitioner-mode"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ConsentGate() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      className={cn(
        "flex items-center justify-center p-8 transition-opacity duration-500",
        isVisible ? "opacity-100" : "opacity-0"
      )}
    >
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-xl font-display">People I Support</CardTitle>
          <CardDescription className="pt-2">
            Tools to support the people you work with
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-muted-foreground text-sm leading-relaxed space-y-4">
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="font-medium text-foreground mb-1">What this view includes:</p>
              <ul className="space-y-1 text-xs">
                <li>• A gentle summary of your patterns</li>
                <li>• Guides and what's been helping</li>
                <li>• How you've been doing lately</li>
                <li>• A space for shared notes</li>
              </ul>
            </div>
            
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="font-medium text-foreground mb-1">Privacy and safety:</p>
              <ul className="space-y-1 text-xs">
                <li>• All data stays local to your device</li>
                <li>• Nothing is shared externally</li>
                <li>• You control what to export or share</li>
              </ul>
            </div>

            <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
              <p className="font-medium text-amber-700 dark:text-amber-400 mb-1">Important note:</p>
              <p className="text-xs">
                This tool supports self-coaching and awareness work. It is not a substitute 
                for clinical diagnosis, treatment, or professional mental health care.
              </p>
            </div>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Use the toggle above to enable practitioner tools.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function CollapsibleSection({ 
  title, 
  icon: Icon, 
  children, 
  defaultOpen = false,
  testId
}: { 
  title: string; 
  icon: typeof Activity; 
  children: React.ReactNode;
  defaultOpen?: boolean;
  testId?: string;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CollapsibleTrigger className="w-full" data-testid={testId ? `button-toggle-${testId}` : undefined}>
          <CardHeader className="pb-3 cursor-pointer rounded-t-lg">
            <CardTitle className="text-base flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-primary" />
                {title}
              </div>
              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            {children}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

function ClientSummarySection() {
  const [notes, setNotes] = useLocalStorage("life-lab-practitioner-client-notes", "");
  
  return (
    <Card className="md:col-span-2 lg:col-span-3">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Heart className="w-4 h-4 text-primary" />
          Client Summary
        </CardTitle>
        <CardDescription>
          Overview and notes for collaborative sessions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="p-3 bg-muted/50 rounded-lg text-center">
            <p className="text-2xl font-bold text-primary">—</p>
            <p className="text-xs text-muted-foreground">Days Active</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg text-center">
            <p className="text-2xl font-bold text-primary">—</p>
            <p className="text-xs text-muted-foreground">Loops Completed</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg text-center">
            <p className="text-2xl font-bold text-primary">—</p>
            <p className="text-xs text-muted-foreground">Protocols Used</p>
          </div>
        </div>
        
        <Separator />
        
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <StickyNote className="w-4 h-4" />
            Session Notes
          </label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about this client's progress, observations, or session plans..."
            className="min-h-[100px]"
            data-testid="input-session-notes"
          />
          <p className="text-xs text-muted-foreground">
            Notes are stored locally and never shared externally.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function RegulationUsageSection() {
  return (
    <CollapsibleSection title="Regulation Loop Usage" icon={RefreshCw} defaultOpen={true} testId="regulation-usage">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Loops completed this week</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Most used stage</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Average completion time</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Stages often skipped</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">"I'm stuck" button usage</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          No regulation loop data recorded yet. Data will appear as the client uses the Regulation Loop.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function ProtocolUsageSection() {
  return (
    <CollapsibleSection title="Protocol Usage" icon={FileText} defaultOpen={true} testId="protocol-usage">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Protocols used this week</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Most effective protocol</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Last protocol used</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Custom protocols created</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          No protocol usage data recorded yet.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function SymptomLogsSection() {
  return (
    <CollapsibleSection title="What I'm Noticing" icon={Activity} testId="symptom-logs">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Entries this week</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Common patterns</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Trend</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Rest needed</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          Nothing logged yet. That's okay.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function MedicationNotesSection() {
  return (
    <CollapsibleSection title="Medication Notes" icon={Pill} testId="medication-notes">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Active medications</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Adherence rate</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Side effects noted</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Effectiveness rating</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          No medication data recorded yet.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function CapacityTrendsSection() {
  return (
    <CollapsibleSection title="Capacity Trends" icon={TrendingUp} testId="capacity-trends">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Average capacity this week</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Lowest day</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Highest day</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Weekly trend</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          Capacity data will appear as the client logs check-ins.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function CycleCorrelationsSection() {
  return (
    <CollapsibleSection title="Cycle Correlations" icon={Moon} testId="cycle-correlations">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Cycle tracking enabled</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Current phase</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Phase-symptom correlations</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          Cycle correlation data will appear when cycle tracking is active.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function RecentPatternsSection() {
  return (
    <CollapsibleSection title="Recent Patterns" icon={Lightbulb} testId="recent-patterns">
      <div className="space-y-3">
        <div className="p-3 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">
            Pattern analysis will appear here as more data is collected. 
            The system looks for correlations between triggers, symptoms, 
            time of day, and cycle phases.
          </p>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Detected patterns</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Pattern confidence</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          Patterns are calculated locally. No data leaves your device.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function EmergencyUsageSection() {
  return (
    <CollapsibleSection title="Emergency Screen Usage" icon={AlertTriangle} testId="emergency-usage">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Emergency sessions this month</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Most used tool</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Average session duration</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Exit reason trends</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          Emergency usage data helps understand crisis patterns.
        </p>
      </div>
    </CollapsibleSection>
  );
}

function RecentActivitySection() {
  return (
    <CollapsibleSection title="Recent Activity Summary" icon={Clock} defaultOpen={true} testId="recent-activity">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Last check-in</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">TRACE cycles this week</span>
          <Badge variant="secondary">0</Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Capacity trend</span>
          <span className="text-foreground">—</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Days since last shutdown</span>
          <span className="text-foreground">—</span>
        </div>
        <Separator className="my-2" />
        <p className="text-xs text-muted-foreground">
          No recent activity to display.
        </p>
      </div>
    </CollapsibleSection>
  );
}

export default function PractitionerDashboard() {
  const { isPractitionerMode, setIsPractitionerMode } = usePractitionerMode();

  const handleToggle = (checked: boolean) => {
    setIsPractitionerMode(checked);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-practitioner-title">
          People I Support
        </h1>
        <p className="text-muted-foreground mt-1">
          Tools for collaborative coaching and support
        </p>
      </div>

      {/* Toggle - Always Visible */}
      <PractitionerModeToggle 
        isEnabled={isPractitionerMode} 
        onToggle={handleToggle} 
      />

      {/* Conditional Content */}
      {!isPractitionerMode ? (
        <ConsentGate />
      ) : (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-export-summary">
              <Download className="w-4 h-4" />
              Export Summary
            </Button>
          </div>

          <ClientSummarySection />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <RegulationUsageSection />
            <ProtocolUsageSection />
            <RecentActivitySection />
            <SymptomLogsSection />
            <MedicationNotesSection />
            <CapacityTrendsSection />
            <CycleCorrelationsSection />
            <RecentPatternsSection />
            <EmergencyUsageSection />
          </div>

          <div className="pt-4 border-t space-y-2">
            <p className="text-xs text-muted-foreground text-center">
              All data is stored locally on your device. This view is for self-coaching support only.
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Data shown here is read-only and summarized for collaborative review.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
