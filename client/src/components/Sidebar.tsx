import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BookOpen, 
  Activity, 
  FlaskConical, 
  History, 
  LineChart, 
  Settings,
  BrainCircuit
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Operating Manual", icon: BookOpen, href: "/manual" },
  { label: "Cycle Log", icon: Activity, href: "/cycle/new" },
  { label: "Experiments", icon: FlaskConical, href: "/experiments" },
  { label: "History", icon: History, href: "/history" },
  { label: "Pattern Analysis", icon: LineChart, href: "/analysis" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <BrainCircuit className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight">Life Regulation</h1>
          <p className="text-xs text-muted-foreground font-medium">Lab & Log</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer",
                  isActive
                    ? "bg-primary/10 text-primary shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border">
        <div className="bg-secondary/50 rounded-xl p-4">
          <p className="text-xs font-medium text-muted-foreground mb-1">Status</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">System Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-2 flex justify-around items-center z-50 pb-safe">
      {NAV_ITEMS.slice(0, 5).map((item) => (
        <Link key={item.href} href={item.href}>
           <div className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
             <item.icon className="w-6 h-6" />
           </div>
        </Link>
      ))}
    </div>
  );
}
