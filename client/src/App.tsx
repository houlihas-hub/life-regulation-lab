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
import lrlLogo from "@/assets/lrl-logo.jpeg";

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
      <Route path="/cycle-tracking" component={CycleTracking} />
      <Route path="/medications" component={MedicationTracker} />
      <Route path="/automations" component={AutomationBuilder} />
      <Route path="/shared-packs" component={SharedPacks} />
      <Route path="/projects" component={ProjectWorkspace} />
      <Route path="/environments" component={EnvironmentMapper} />
      <Route path="/settings-export" component={SettingsExport} />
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

function AppContent() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      {/* Main layout container - no stacking context issues */}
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
          <main className="flex-1 overflow-y-auto smooth-scroll safe-area-bottom">
            <PageErrorBoundary>
              <Router />
            </PageErrorBoundary>
          </main>
        </SidebarInset>
      </div>
      {/* Drawer rendered LAST - at root level, outside all layout containers */}
      <AppSidebar />
    </SidebarProvider>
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

  // Manual fallback drawer state
  const [fallbackDrawerOpen, setFallbackDrawerOpen] = useState(false);

  // Fallback drawer handlers
  const openFallbackDrawer = () => {
    setFallbackDrawerOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeFallbackDrawer = () => {
    setFallbackDrawerOpen(false);
    document.body.style.overflow = '';
  };

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('life-lab-theme') || 'calm';
    document.documentElement.classList.remove('dark', 'high-contrast');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'high-contrast') {
      document.documentElement.classList.add('dark', 'high-contrast');
    }
  }, []);

  // Escape key handler for fallback drawer
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fallbackDrawerOpen) {
        closeFallbackDrawer();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [fallbackDrawerOpen]);

  // Navigation items for fallback drawer
  const fallbackNavItems = [
    { href: '/', label: 'Dashboard' },
    { href: '/rhythm', label: 'Rhythm Dashboard' },
    { href: '/manual', label: 'Operating Manual' },
    { href: '/experiments', label: 'Experiments' },
    { href: '/protocols', label: 'Protocols' },
    { href: '/routines', label: 'Routines' },
    { href: '/context', label: 'Context' },
    { href: '/environments', label: 'Environments' },
    { href: '/automations', label: 'Automations' },
    { href: '/projects', label: 'Projects' },
    { href: '/shared-packs', label: 'Shared Packs' },
    { href: '/settings-export', label: 'Settings & Export' },
    { href: '/emergency', label: 'Emergency Support' },
  ];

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

          {/* Manual Fallback Drawer - Always in DOM, visibility controlled by state */}
          {/* Overlay */}
          <div
            data-testid="fallback-drawer-overlay"
            onClick={closeFallbackDrawer}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100vh',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              zIndex: 99998,
              opacity: fallbackDrawerOpen ? 1 : 0,
              pointerEvents: fallbackDrawerOpen ? 'auto' : 'none',
              transition: 'opacity 300ms ease-in-out',
            }}
          />

          {/* Drawer Panel */}
          <div
            data-testid="fallback-drawer"
            data-state={fallbackDrawerOpen ? 'open' : 'closed'}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '80vw',
              maxWidth: '320px',
              height: '100vh',
              backgroundColor: '#1a1a2e',
              color: '#ffffff',
              zIndex: 99999,
              transform: fallbackDrawerOpen ? 'translateX(0)' : 'translateX(-100%)',
              transition: 'transform 300ms ease-out',
              visibility: fallbackDrawerOpen ? 'visible' : 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '4px 0 20px rgba(0, 0, 0, 0.5)',
              overflowY: 'auto',
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            {/* Drawer Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>Navigation</span>
              <button
                onClick={closeFallbackDrawer}
                data-testid="fallback-drawer-close"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            {/* Drawer Navigation */}
            <nav style={{ padding: '1rem', flex: 1 }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {fallbackNavItems.map((item) => (
                  <li key={item.href} style={{ marginBottom: '0.25rem' }}>
                    <a
                      href={item.href}
                      onClick={closeFallbackDrawer}
                      data-testid={`fallback-nav-${item.href.replace('/', '') || 'home'}`}
                      style={{
                        display: 'block',
                        padding: '0.75rem 1rem',
                        color: '#ffffff',
                        textDecoration: 'none',
                        borderRadius: '0.5rem',
                        transition: 'background-color 150ms',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Fallback Menu Button - Only visible when needed */}
          <button
            onClick={openFallbackDrawer}
            data-testid="fallback-menu-button"
            style={{
              position: 'fixed',
              bottom: '1.5rem',
              right: '1.5rem',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#6366f1',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              cursor: 'pointer',
              zIndex: 99990,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              transition: 'transform 150ms, box-shadow 150ms',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
            }}
          >
            ☰
          </button>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
  