import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

// Pages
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
import NotFound from "@/pages/not-found";
import { CycleForm } from "@/components/CycleForm";

function Router() {
  return (
    <Switch>
      <Route path="/" component={DailyDashboard} />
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
      <Route path="/settings" component={Settings} />
      <Route path="/contact" component={Contact} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={sidebarStyle as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <SidebarInset className="flex flex-col">
              <header className="flex items-center gap-4 h-12 px-4 border-b border-border bg-background shrink-0">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <span className="text-sm font-medium text-muted-foreground">Life Regulation Lab</span>
              </header>
              <main className="flex-1 overflow-y-auto">
                <Router />
              </main>
            </SidebarInset>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
