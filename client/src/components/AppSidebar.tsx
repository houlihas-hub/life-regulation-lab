import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  BookOpen, 
  Activity, 
  FlaskConical, 
  History, 
  LineChart, 
  Settings,
  GitBranch,
  Calendar,
  Library,
  CalendarDays,
  Battery,
  Sparkles,
  FileText,
  Mail
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { label: "Daily Check-In", icon: LayoutDashboard, href: "/" },
  { label: "Operating Manual", icon: BookOpen, href: "/manual" },
  { label: "Cycle Log", icon: Activity, href: "/cycle/new" },
  { label: "Timeline", icon: GitBranch, href: "/timeline" },
  { label: "Experiments", icon: FlaskConical, href: "/experiments" },
  { label: "Protocols", icon: Library, href: "/protocols" },
];

const SECONDARY_ITEMS = [
  { label: "History", icon: History, href: "/history" },
  { label: "Weekly Review", icon: Calendar, href: "/weekly-review" },
  { label: "Monthly Reflection", icon: FileText, href: "/monthly-reflection" },
  { label: "Insight Generator", icon: Sparkles, href: "/insight-generator" },
  { label: "Pattern Analysis", icon: LineChart, href: "/analysis" },
];

const TERTIARY_ITEMS = [
  { label: "Shutdown Calendar", icon: CalendarDays, href: "/calendar" },
  { label: "Capacity Map", icon: Battery, href: "/capacity-map" },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-border">
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="shrink-0 w-9 h-9 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center">
            <img 
              src="/logo.png" 
              alt="Life Lab" 
              className="w-7 h-7 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
            <h1 className="font-display font-bold text-base leading-tight truncate">Life Regulation</h1>
            <p className="text-xs text-muted-foreground font-medium">Lab & Log</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '') || 'dashboard'}`}
                    >
                      <Link href={item.href}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Review & Analysis</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {SECONDARY_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Visualizations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {TERTIARY_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              isActive={location === '/contact'}
              tooltip="Contact"
              data-testid="nav-contact"
            >
              <Link href="/contact">
                <Mail className="w-4 h-4" />
                <span>Contact</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              isActive={location === '/settings'}
              tooltip="Settings"
              data-testid="nav-settings"
            >
              <Link href="/settings">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
