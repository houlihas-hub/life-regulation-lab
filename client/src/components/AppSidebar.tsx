import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  LayoutGrid,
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
  Mail,
  Users,
  UserCircle,
  Crown,
  Grid3X3,
  Package,
  Layers,
  Microscope,
  Inbox,
  Clock,
  Sunrise,
  MapPin,
  Sun,
  Moon,
  Pill,
  AlertTriangle,
  TrendingUp,
  Zap,
  Share2,
  FolderKanban,
  Map,
  Download,
  RotateCcw,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePractitionerMode } from "@/hooks/use-data";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, href: "/" },
  { label: "Classic View", icon: LayoutDashboard, href: "/classic" },
  { label: "Rhythm Dashboard", icon: Sunrise, href: "/rhythm" },
  { label: "Context Dashboard", icon: MapPin, href: "/context" },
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
  { label: "Insight Inbox", icon: Inbox, href: "/insights" },
  { label: "Insight Generator", icon: Sparkles, href: "/insight-generator" },
  { label: "OM Auto-Update", icon: Sparkles, href: "/om-update" },
  { label: "Pattern Analysis", icon: LineChart, href: "/analysis" },
  { label: "Advanced Pattern Lab", icon: Microscope, href: "/pattern-lab" },
];

const TERTIARY_ITEMS = [
  { label: "Shutdown Calendar", icon: CalendarDays, href: "/calendar" },
  { label: "Capacity Map", icon: Battery, href: "/capacity-map" },
  { label: "Seasonal Insights", icon: Sun, href: "/seasonal" },
  { label: "Long-Range Timeline", icon: TrendingUp, href: "/long-range-timeline" },
];

const HEALTH_ITEMS = [
  { label: "Regulation Loop", icon: RotateCcw, href: "/regulation-loop" },
  { label: "Emergency Support", icon: AlertTriangle, href: "/emergency" },
  { label: "Cycle Tracking", icon: Moon, href: "/cycle-tracking" },
  { label: "Medication Tracker", icon: Pill, href: "/medications" },
];

const BUILDER_ITEMS = [
  { label: "Gallery", icon: Grid3X3, href: "/gallery" },
  { label: "Pack Library", icon: Package, href: "/pack-library" },
  { label: "Pack Manager", icon: Layers, href: "/packs" },
  { label: "Routine Builder", icon: Clock, href: "/routines" },
  { label: "Template Builder", icon: Layers, href: "/templates" },
];

const ADVANCED_ITEMS = [
  { label: "Automations", icon: Zap, href: "/automations" },
  { label: "Shared Packs", icon: Share2, href: "/shared-packs" },
  { label: "Projects", icon: FolderKanban, href: "/projects" },
  { label: "Environments", icon: Map, href: "/environments" },
  { label: "Settings & Export", icon: Download, href: "/settings-export" },
];

const PRACTITIONER_LINK = { label: "Practitioner", icon: UserCircle, href: "/practitioner" };

const PRACTITIONER_TOOLS = [
  { label: "Client Profiles", icon: Users, href: "/profiles" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { isPractitionerMode } = usePractitionerMode();
  const { setOpenMobile } = useSidebar();

  // Close drawer when navigating (unified layout - always close)
  const handleNavClick = () => {
    setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon">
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
                      <Link href={item.href} onClick={handleNavClick}>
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
                      <Link href={item.href} onClick={handleNavClick}>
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
                      <Link href={item.href} onClick={handleNavClick}>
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
          <SidebarGroupLabel>Health & Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {HEALTH_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href} onClick={handleNavClick}>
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
          <SidebarGroupLabel>Builder Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {BUILDER_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href} onClick={handleNavClick}>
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
          <SidebarGroupLabel>Advanced</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ADVANCED_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href} onClick={handleNavClick}>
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
          <SidebarGroupLabel className="text-primary">Practitioner</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  isActive={location === PRACTITIONER_LINK.href}
                  tooltip={PRACTITIONER_LINK.label}
                  data-testid="nav-practitioner"
                >
                  <Link href={PRACTITIONER_LINK.href} onClick={handleNavClick}>
                    <PRACTITIONER_LINK.icon className="w-4 h-4" />
                    <span>{PRACTITIONER_LINK.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {isPractitionerMode && PRACTITIONER_TOOLS.map((item) => {
                const isActive = location === item.href || location.startsWith('/session/');
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '')}`}
                    >
                      <Link href={item.href} onClick={handleNavClick}>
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
              isActive={location === '/subscription'}
              tooltip="Subscription"
              data-testid="nav-subscription"
            >
              <Link href="/subscription" onClick={handleNavClick}>
                <Crown className="w-4 h-4" />
                <span>Subscription</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              isActive={location === '/contact'}
              tooltip="Contact"
              data-testid="nav-contact"
            >
              <Link href="/contact" onClick={handleNavClick}>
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
              <Link href="/settings" onClick={handleNavClick}>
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
