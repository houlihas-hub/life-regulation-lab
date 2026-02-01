import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ErrorBoundary, PageErrorBoundary } from "@/components/ErrorBoundary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Lock, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { registerAllWidgets } from "@/lib/register-widgets";
import { runMigrations } from "@/lib/data-migration";
import lrlLogo from "@/assets/lrl-logo.jpeg";
import { MicroMessageProvider, useShowMessageOnReturn } from "@/components/ui/micro-message";
import { useSensoryIntelligence } from "@/hooks/use-data";

// Run data migrations on app load (before any data access)
runMigrations();

registerAllWidgets();

// Pages
import CustomDashboard from "@/pages/CustomDashboard";
import DailyDashboard from "@/pages/DailyDashboard";
import Manual from "@/pages/Manual";
import History from "@/pages/History";
import Analysis from "@/pages/Analysis";
import Settings from "@/pages/Settings";
import Contact from "@/pages/Contact";
import Experiments from "@/pages/Experiments";
import Timeline from "@/pages/Timeline";
import WeeklyReview from "@/pages/WeeklyReview";
import Protocols from "@/pages/Protocols";
import InsightInbox from "@/pages/InsightInbox";
import MonthlyReflection from "@/pages/MonthlyReflection";
import ShutdownCalendar from "@/pages/ShutdownCalendar";
import CapacityMap from "@/pages/CapacityMap";
import InsightGenerator from "@/pages/InsightGenerator";
import OMAutoUpdate from "@/pages/OMAutoUpdate";
import ClientProfiles from "@/pages/ClientProfiles";
import SessionView from "@/pages/SessionView";
import SubscriptionSettings from "@/pages/SubscriptionSettings";
import TemplateBuilder from "@/pages/TemplateBuilder";
import PackManager from "@/pages/PackManager";
import PackBrowser from "@/pages/PackBrowser";
import Gallery from "@/pages/Gallery";
import AdvancedPatternLab from "@/pages/AdvancedPatternLab";
import RhythmDashboard from "@/pages/RhythmDashboard";
import RoutineBuilder from "@/pages/RoutineBuilder";
import ContextDashboard from "@/pages/ContextDashboard";
import ContextSettings from "@/pages/ContextSettings";
import SeasonalDashboard from "@/pages/SeasonalDashboard";
import LongRangeTimeline from "@/pages/LongRangeTimeline";
import EmergencyScreen from "@/pages/EmergencyScreen";
import CycleTracking from "@/pages/CycleTracking";
import MedicationTracker from "@/pages/MedicationTracker";
import AutomationBuilder from "@/pages/AutomationBuilder";
import SharedPacks from "@/pages/SharedPacks";
import ProjectWorkspace from "@/pages/ProjectWorkspace";
import EnvironmentMapper from "@/pages/EnvironmentMapper";
import SettingsExport from "@/pages/SettingsExport";
import RegulationLoop from "@/pages/RegulationLoop";
import PractitionerDashboard from "@/pages/PractitionerDashboard";
import PractitionerMode from "@/pages/PractitionerMode";
import PrivacyNotice from "@/pages/PrivacyNotice";
import AboutApp from "@/pages/AboutApp";
import NotFound from "@/pages/not-found";
import { CycleForm } from "@/components/CycleForm";

function Router() {
  return (
    <Switch>
      <Route path="/" component={CustomDashboard} />
      <Route path="/classic" component={DailyDashboard} />
      <Route path="/manual" component={Manual} />
      <Route path="/cycle/new" component={CycleForm} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/history" component={History} />
      <Route path="/analysis" component={Analysis} />
      <Route path="/experiments" component={Experiments} />
      <Route path="/protocols" component={Protocols} />
      <Route path="/weekly-review" component={WeeklyReview} />
      <Route path="/insights" component={InsightInbox} />
      <Route path="/monthly-reflection" component={MonthlyReflection} />
      <Route path="/calendar" component={ShutdownCalendar} />
      <Route path="/capacity-map" component={CapacityMap} />
      <Route path="/insight-generator" component={InsightGenerator} />
      <Route path="/om-update" component={OMAutoUpdate} />
      <Route path="/profiles" component={ClientProfiles} />
      <Route path="/session/:profileId" component={SessionView} />
      <Route path="/subscription" component={SubscriptionSettings} />
      <Route path="/templates" component={TemplateBuilder} />
      <Route path="/packs" component={PackManager} />
      <Route path="/pack-library" component={PackBrowser} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/pattern-lab" component={AdvancedPatternLab} />
      <Route path="/rhythm" component={RhythmDashboard} />
      <Route path="/routines" component={RoutineBuilder} />
      <Route path="/context" component={ContextDashboard} />
      <Route path="/context/settings" component={ContextSettings} />
      <Route path="/seasonal" component={SeasonalDashboard} />
      <Route path="/long-range-timeline" component={LongRangeTimeline} />
      <Route path="/emergency" component={EmergencyScreen} />
      <Route path="/regulation-loop" component={RegulationLoop} />
      <Route path="/cycle-tracking" component={CycleTracking} />
      <Route path="/medications" component={MedicationTracker} />
      <Route path="/automations" component={AutomationBuilder} />
      <Route path="/shared-packs" component={SharedPacks} />
      <Route path="/projects" component={ProjectWorkspace} />
      <Route path="/environments" component={EnvironmentMapper} />
      <Route path="/settings-export" component={SettingsExport} />
      <Route path="/practitioner" component={PractitionerDashboard} />
      <Route path="/practitioner-mode" component={PractitionerMode} />
      <Route path="/privacy-notice" component={PrivacyNotice} />
      <Route path="/about" component={AboutApp} />
      <Route path="/settings" component={Settings} />
      <Route path="/contact" component={Contact} />
      <Route component={NotFound} />
    </Switch>
  );
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPassword = localStorage.getItem('life-lab-password');
    if (password === storedPassword) {
      sessionStorage.setItem('life-lab-unlocked', 'true');
      onUnlock();
    } else {
      setError("Incorrect password");
      setPassword("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="max-w-sm w-full">
        <CardContent className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-xl font-display font-semibold">Life Regulation Lab</h1>
            <p className="text-sm text-muted-foreground">Enter your password to continue</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Password"
              className="h-12 text-center"
              autoFocus
              data-testid="input-unlock-password"
            />
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <Button type="submit" className="w-full h-12" data-testid="button-unlock">
              Unlock
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function AppContentInner() {
  useShowMessageOnReturn();
  const { getSensoryClasses } = useSensoryIntelligence();
  
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  const sensoryClasses = getSensoryClasses();

  return (
    <div className={`min-h-screen w-full bg-background ${sensoryClasses}`.trim()}>
      <SidebarProvider style={sidebarStyle as React.CSSProperties}>
        <div className="flex h-screen w-full" style={{ position: "static" }}>
          <SidebarInset className="flex flex-col min-w-0 w-full" style={{ position: "static", overflow: "visible" }}>
            <header className="flex items-center gap-3 h-14 px-4 border-b border-border bg-background shrink-0 sticky top-0 z-10">
              <SidebarTrigger className="touch-target shrink-0" data-testid="button-sidebar-toggle" />
              <div className="flex items-center flex-1 min-w-0 z-0">
                <img 
                  src={lrlLogo} 
                  alt="Life Regulation Lab" 
                  className="h-8 max-h-8 w-auto max-w-[180px] object-contain"
                />
              </div>
              <Link href="/emergency">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-orange-500"
                  data-testid="button-emergency"
                  title="Emergency Support"
                >
                  <AlertTriangle className="h-5 w-5" />
                </Button>
              </Link>
            </header>
            <main className="flex-1 overflow-y-auto smooth-scroll safe-area-bottom bg-background">
              <PageErrorBoundary>
                <Router />
              </PageErrorBoundary>
            </main>
          </SidebarInset>
        </div>
        <AppSidebar />
      </SidebarProvider>
    </div>
  );
}

function AppContent() {
  return (
    <MicroMessageProvider>
      <AppContentInner />
    </MicroMessageProvider>
  );
}

function App() {
  const [isLocked, setIsLocked] = useState(() => {
    const passwordEnabled = localStorage.getItem('life-lab-password-enabled') === 'true';
    const hasPassword = !!localStorage.getItem('life-lab-password');
    const isUnlocked = sessionStorage.getItem('life-lab-unlocked') === 'true';
    // Guard against lockout: only lock if password exists AND is enabled
    if (passwordEnabled && !hasPassword) {
      // Corrupted state - disable password lock to prevent lockout
      localStorage.setItem('life-lab-password-enabled', 'false');
      return false;
    }
    return passwordEnabled && hasPassword && !isUnlocked;
  });

  // Apply saved theme and preferences on mount
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply theme
    const savedTheme = localStorage.getItem('life-lab-theme') || 'calm';
    root.classList.remove('dark', 'high-contrast', 'soft', 'warm');
    if (savedTheme === 'dark') {
      root.classList.add('dark');
    } else if (savedTheme === 'high-contrast') {
      root.classList.add('dark', 'high-contrast');
    } else if (savedTheme === 'soft') {
      root.classList.add('soft');
    } else if (savedTheme === 'warm') {
      root.classList.add('warm');
    }
    
    // Apply preferences (v43)
    try {
      const savedPrefs = localStorage.getItem('life-lab-preferences');
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        root.classList.remove('reduced-motion', 'focus-mode', 'simplified-ui', 'large-text', 'high-contrast-text');
        root.classList.remove('density-spacious', 'density-standard', 'density-compact');
        root.classList.remove('pace-slow', 'pace-medium', 'pace-fast');
        root.classList.remove('tone-minimal', 'tone-supportive', 'tone-very-supportive');
        
        if (prefs.reducedMotion) root.classList.add('reduced-motion');
        if (prefs.focusMode) root.classList.add('focus-mode');
        if (prefs.simplifiedUI) root.classList.add('simplified-ui');
        if (prefs.largeText) root.classList.add('large-text');
        if (prefs.highContrastText) root.classList.add('high-contrast-text');
        
        root.classList.add(`density-${prefs.visualDensity || 'standard'}`);
        root.classList.add(`pace-${prefs.pacePreference || 'medium'}`);
        root.classList.add(`tone-${prefs.tonePreference || 'supportive'}`);
      } else {
        // Apply defaults
        root.classList.add('density-standard', 'pace-medium', 'tone-supportive');
      }
    } catch (e) {
      // Apply defaults on parse error
      root.classList.add('density-standard', 'pace-medium', 'tone-supportive');
    }
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          {isLocked ? (
            <LockScreen onUnlock={() => setIsLocked(false)} />
          ) : (
            <AppContent />
          )}
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
  