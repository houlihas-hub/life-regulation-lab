import { Switch, Route, Link } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar, MobileNav } from "@/components/Sidebar";

// Pages
import Dashboard from "@/pages/Dashboard";
import Manual from "@/pages/Manual";
import History from "@/pages/History";
import Analysis from "@/pages/Analysis";
import Settings from "@/pages/Settings";
import Experiments from "@/pages/Experiments";
import NotFound from "@/pages/not-found";
import { CycleForm } from "@/components/CycleForm";

function Router() {
  return (
    <div className="flex min-h-screen bg-background text-foreground font-body">
      <Sidebar />
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto h-screen scroll-smooth">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/manual" component={Manual} />
          <Route path="/cycle/new" component={CycleForm} />
          <Route path="/history" component={History} />
          <Route path="/analysis" component={Analysis} />
          <Route path="/experiments" component={Experiments} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <MobileNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
