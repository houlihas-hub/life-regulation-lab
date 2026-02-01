import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  RefreshCw, 
  FileText, 
  Activity, 
  Pill, 
  Clock,
  Shield,
  CheckCircle
} from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { cn } from "@/lib/utils";

function ConsentGate({ onConsent }: { onConsent: () => void }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      className={cn(
        "min-h-[80vh] flex items-center justify-center p-8 transition-opacity duration-500",
        isVisible ? "opacity-100" : "opacity-0"
      )}
    >
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-xl font-display">Practitioner Access</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-muted-foreground text-sm leading-relaxed space-y-3">
            <p>
              This section provides a read-only summary view of regulation data 
              for collaborative coaching and practitioner support.
            </p>
            <p>
              All data stays local to your device. Nothing is shared externally 
              unless you choose to export it.
            </p>
            <p>
              By enabling this view, you acknowledge this is for self-coaching 
              support only — not clinical diagnosis or treatment.
            </p>
          </div>
          <Button 
            onClick={onConsent} 
            className="w-full gap-2"
            data-testid="button-enable-practitioner"
          >
            <CheckCircle className="w-4 h-4" />
            Enable Practitioner View
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function RegulationUsageSection() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-primary" />
          Regulation Loop Usage
        </CardTitle>
      </CardHeader>
      <CardContent>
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
          <p className="text-xs text-muted-foreground pt-2 border-t">
            No regulation loop data recorded yet.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function ProtocolUsageSection() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          Protocol Usage
        </CardTitle>
      </CardHeader>
      <CardContent>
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
          <p className="text-xs text-muted-foreground pt-2 border-t">
            No protocol usage data recorded yet.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function SymptomLogsSection() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          Symptom Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entries this week</span>
            <Badge variant="secondary">0</Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Common triggers</span>
            <span className="text-foreground">—</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Trend</span>
            <span className="text-foreground">—</span>
          </div>
          <p className="text-xs text-muted-foreground pt-2 border-t">
            No symptom logs recorded yet.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function MedicationNotesSection() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Pill className="w-4 h-4 text-primary" />
          Medication Notes
        </CardTitle>
      </CardHeader>
      <CardContent>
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
            <span className="text-muted-foreground">Notes this week</span>
            <span className="text-foreground">0</span>
          </div>
          <p className="text-xs text-muted-foreground pt-2 border-t">
            No medication data recorded yet.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivitySection() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Recent Activity Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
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
          <p className="text-xs text-muted-foreground pt-2 border-t">
            No recent activity to display.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PractitionerDashboard() {
  const [hasConsent, setHasConsent] = useLocalStorage("life-lab-practitioner-consent", false);
  const [showDashboard, setShowDashboard] = useState(hasConsent);

  const handleConsent = () => {
    setHasConsent(true);
    setShowDashboard(true);
  };

  if (!showDashboard) {
    return <ConsentGate onConsent={handleConsent} />;
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-practitioner-title">
          Practitioner Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Read-only summary view for collaborative coaching support
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <RegulationUsageSection />
        <ProtocolUsageSection />
        <SymptomLogsSection />
        <MedicationNotesSection />
        <RecentActivitySection />
      </div>

      <div className="pt-4 border-t">
        <p className="text-xs text-muted-foreground text-center">
          All data is stored locally on your device. This view is for self-coaching support only.
        </p>
      </div>
    </div>
  );
}
