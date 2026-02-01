/**
 * ============================================================================
 * ADMINISTRATIVE / PRACTITIONER LAYER
 * Do Not Modify or Remove in Emotional Architecture Updates
 * ============================================================================
 * 
 * This page provides the toggle access point for Practitioner Mode.
 * When enabled, additional practitioner tools become visible in the sidebar.
 * This is an administrative function, not part of the emotional companion layers.
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, CheckCircle, Info } from "lucide-react";
import { usePractitionerMode } from "@/hooks/use-data";
import { useMicroMessage } from "@/components/ui/micro-message";

export default function PractitionerMode() {
  const { isPractitionerMode, setIsPractitionerMode } = usePractitionerMode();
  const { showMessage } = useMicroMessage();

  const handleToggle = (checked: boolean) => {
    setIsPractitionerMode(checked);
    showMessage('settings_save');
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-display font-semibold flex items-center gap-3">
          <Users className="w-6 h-6 text-primary" />
          Practitioner Mode
        </h1>
        <p className="text-muted-foreground">
          Enable practitioner tools and dashboard.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Practitioner Mode
            </span>
            <Badge 
              variant={isPractitionerMode ? "default" : "secondary"}
              className="ml-2"
              data-testid="badge-practitioner-status"
            >
              {isPractitionerMode ? (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Active
                </span>
              ) : (
                "Inactive"
              )}
            </Badge>
          </CardTitle>
          <CardDescription>
            Tools for coaches, therapists, and support people working with clients.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="practitioner-toggle" className="text-base font-medium">
                  Enable Practitioner Mode
                </Label>
                <p className="text-sm text-muted-foreground">
                  Enables practitioner tools within People I Support
                </p>
              </div>
            </div>
            <Switch
              id="practitioner-toggle"
              checked={isPractitionerMode}
              onCheckedChange={handleToggle}
              data-testid="switch-practitioner-mode"
            />
          </div>

          <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">About Practitioner Mode:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>"People I Support" is always available in the sidebar footer</li>
                  <li>Dashboard content appears within People I Support when enabled</li>
                  <li>Session notes and observations can be recorded</li>
                  <li>All data remains local to your device</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
            <p className="text-sm text-amber-700 dark:text-amber-400">
              <span className="font-medium">Important:</span> This tool supports self-coaching and awareness work. 
              It is not a substitute for clinical diagnosis, treatment, or professional mental health care.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
