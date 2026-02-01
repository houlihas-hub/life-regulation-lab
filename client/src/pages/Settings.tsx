import { useSettings, usePractitionerMode, useSubscription, TIER_INFO } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { TierBadge } from "@/components/PaywallGate";
import { AlertTriangle, Download, Upload, Moon, Sun, Contrast, Palette, Lock, Shield, Info, Users, Heart, Crown, ArrowRight, FileText, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { useMicroMessage } from "@/components/ui/micro-message";
import { APP_CONFIG } from "@/lib/app-config";

export default function Settings() {
  const { showMessage } = useMicroMessage();
  const { theme, setTheme, resetAllData } = useSettings();
  const { isPractitionerMode, setIsPractitionerMode } = usePractitionerMode();
  const { currentTier, getTierInfo, canAccess } = useSubscription();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tierInfo = getTierInfo();
  
  const [passwordEnabled, setPasswordEnabled] = useState(() => {
    return localStorage.getItem('life-lab-password-enabled') === 'true';
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove('dark', 'high-contrast');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'high-contrast') {
      document.documentElement.classList.add('dark', 'high-contrast');
    }
  }, [theme]);

  const exportData = () => {
    const data = {
      manual: localStorage.getItem('life-lab-manual'),
      cycles: localStorage.getItem('life-lab-cycles'),
      experiments: localStorage.getItem('life-lab-experiments'),
      bodyFactors: localStorage.getItem('life-lab-body-factors'),
      protocols: localStorage.getItem('life-lab-protocols'),
      insights: localStorage.getItem('life-lab-insights'),
      exportedAt: new Date().toISOString(),
      version: APP_CONFIG.version,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-lab-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.manual) localStorage.setItem('life-lab-manual', data.manual);
        if (data.cycles) localStorage.setItem('life-lab-cycles', data.cycles);
        if (data.experiments) localStorage.setItem('life-lab-experiments', data.experiments);
        if (data.bodyFactors) localStorage.setItem('life-lab-body-factors', data.bodyFactors);
        if (data.protocols) localStorage.setItem('life-lab-protocols', data.protocols);
        if (data.insights) localStorage.setItem('life-lab-insights', data.insights);
        
        alert('Data imported successfully! The page will reload.');
        window.location.reload();
      } catch (err) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleSetPassword = () => {
    if (password.length < 4) {
      setPasswordError("Password must be at least 4 characters");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    localStorage.setItem('life-lab-password', password);
    localStorage.setItem('life-lab-password-enabled', 'true');
    setPasswordEnabled(true);
    setShowPasswordForm(false);
    setPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const handleDisablePassword = () => {
    localStorage.removeItem('life-lab-password');
    localStorage.setItem('life-lab-password-enabled', 'false');
    setPasswordEnabled(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-page-title">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your data and preferences.</p>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              Appearance
            </CardTitle>
            <CardDescription>Choose a theme that works best for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              <Button 
                variant={theme === 'calm' ? 'default' : 'outline'} 
                onClick={() => { setTheme('calm'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-calm"
              >
                <Sun className="w-5 h-5" />
                <span className="text-xs">Calm Light</span>
              </Button>
              <Button 
                variant={theme === 'dark' ? 'default' : 'outline'} 
                onClick={() => { setTheme('dark'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-dark"
              >
                <Moon className="w-5 h-5" />
                <span className="text-xs">Dark Mode</span>
              </Button>
              <Button 
                variant={theme === 'high-contrast' ? 'default' : 'outline'} 
                onClick={() => { setTheme('high-contrast'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-contrast"
              >
                <Contrast className="w-5 h-5" />
                <span className="text-xs">High Contrast</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscription */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-primary" />
                  Subscription
                </CardTitle>
                <CardDescription>Manage your plan and access more features.</CardDescription>
              </div>
              <TierBadge tier={currentTier} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">{tierInfo.name} Plan</h4>
                <p className="text-xs text-muted-foreground">{tierInfo.description}</p>
              </div>
              <Link href="/subscription">
                <Button variant="outline" className="gap-2" data-testid="button-manage-subscription">
                  Manage
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Security
            </CardTitle>
            <CardDescription>Protect your data with a local password.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <h4 className="font-medium">Password Lock</h4>
                  <p className="text-xs text-muted-foreground">Require password to access app</p>
                </div>
              </div>
              <Switch 
                checked={passwordEnabled}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setShowPasswordForm(true);
                  } else {
                    handleDisablePassword();
                  }
                }}
                data-testid="switch-password"
              />
            </div>

            {showPasswordForm && !passwordEnabled && (
              <div className="space-y-3 p-4 bg-secondary/50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min 4 characters)"
                    className="h-12"
                    data-testid="input-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="h-12"
                    data-testid="input-confirm-password"
                  />
                </div>
                {passwordError && (
                  <p className="text-sm text-destructive">{passwordError}</p>
                )}
                <div className="flex gap-2">
                  <Button onClick={handleSetPassword} className="flex-1" data-testid="button-set-password">
                    Set Password
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPassword("");
                      setConfirmPassword("");
                      setPasswordError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {passwordEnabled && (
              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg flex items-center gap-2">
                <Lock className="w-4 h-4 text-green-600 dark:text-green-400" />
                <p className="text-sm text-green-700 dark:text-green-300">Password protection is enabled</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Practitioner Mode */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Practitioner Mode
            </CardTitle>
            <CardDescription>
              Enable tools for coaches, therapists, and support workers who work with multiple people.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {canAccess('practitioner_mode') ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">Enable Practitioner Tools</h4>
                      <p className="text-xs text-muted-foreground">Access client profiles, session views, and export features</p>
                    </div>
                  </div>
                  <Switch 
                    checked={isPractitionerMode}
                    onCheckedChange={setIsPractitionerMode}
                    data-testid="switch-practitioner-mode"
                  />
                </div>

                {isPractitionerMode && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Practitioner tools are now available in the sidebar. You can create client profiles, 
                      view session summaries, and export reports for collaborative work.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Enable Practitioner Tools</h4>
                    <p className="text-xs text-muted-foreground">
                      Available with <TierBadge tier="practitioner" size="sm" />
                    </p>
                  </div>
                </div>
                <Link href="/subscription">
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-upgrade-practitioner">
                    Upgrade
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
            )}

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
              <p className="text-xs text-amber-700 dark:text-amber-300">
                <strong>Note:</strong> This tool is designed for self-coaching and collaborative support. 
                It is not a diagnostic or treatment system. All data remains local and private.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              All data is stored locally in your browser. Export it regularly for backup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-medium">Export Data</h4>
                <p className="text-xs text-muted-foreground">Download all your logs, manual, protocols, and more.</p>
              </div>
              <Button onClick={exportData} variant="outline" className="gap-2 h-12 sm:h-9" data-testid="button-export">
                <Download className="w-4 h-4" /> Export JSON
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <h4 className="font-medium">Import Data</h4>
                <p className="text-xs text-muted-foreground">Restore from a previous export file.</p>
              </div>
              <div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept=".json" 
                  onChange={handleImport} 
                  className="hidden" 
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  variant="outline" 
                  className="gap-2 h-12 sm:h-9 w-full sm:w-auto"
                  data-testid="button-import"
                >
                  <Upload className="w-4 h-4" /> Import JSON
                </Button>
              </div>
            </div>
            
            <div className="border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
              </div>
              <Button onClick={resetAllData} variant="destructive" className="gap-2 h-12 sm:h-9" data-testid="button-reset">
                <AlertTriangle className="w-4 h-4" /> Reset Everything
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="w-4 h-4" />
              About
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/about">
              <Button variant="ghost" className="w-full justify-between" data-testid="link-about">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  About This App
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/privacy-notice">
              <Button variant="ghost" className="w-full justify-between" data-testid="link-privacy">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Privacy Notice
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <div className="pt-2 border-t border-border">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Your data is stored locally only</span>
                <span className="font-mono" data-testid="text-version">
                  v{APP_CONFIG.version}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
