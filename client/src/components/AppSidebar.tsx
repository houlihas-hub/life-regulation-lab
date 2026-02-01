import { useState } from "react";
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
  ChevronDown,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { usePractitionerMode } from "@/hooks/use-data";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, href: "/" },
  { label: "Classic View", icon: LayoutDashboard, href: "/classic" },
  { label: "Rhythm Dashboard", icon: Sunrise, href: "/rhythm" },
  { label: "Context Dashboard", icon: MapPin, href: "/context" },
];

const REGULATION_ITEMS = [
  { label: "Regulation Loop", icon: RotateCcw, href: "/regulation-loop" },
  { label: "Protocols", icon: Library, href: "/protocols" },
  { label: "Emergency Card", icon: AlertTriangle, href: "/emergency" },
];

const DAILY_LIFE_ITEMS = [
  { label: "Cycle Log", icon: Activity, href: "/cycle/new" },
  { label: "Timeline", icon: GitBranch, href: "/timeline" },
  { label: "Cycle Tracking", icon: Moon, href: "/cycle-tracking" },
  { label: "Medication Tracker", icon: Pill, href: "/medications" },
  { label: "History", icon: History, href: "/history" },
  { label: "Shutdown Calendar", icon: CalendarDays, href: "/calendar" },
  { label: "Capacity Map", icon: Battery, href: "/capacity-map" },
];

const UNDERSTANDING_ITEMS = [
  { label: "Operating Manual", icon: BookOpen, href: "/manual" },
  { label: "Experiments", icon: FlaskConical, href: "/experiments" },
  { label: "Gallery", icon: Grid3X3, href: "/gallery" },
  { label: "Pack Library", icon: Package, href: "/pack-library" },
  { label: "Weekly Review", icon: Calendar, href: "/weekly-review" },
  { label: "Monthly Reflection", icon: FileText, href: "/monthly-reflection" },
  { label: "Insight Inbox", icon: Inbox, href: "/insights" },
  { label: "Insight Generator", icon: Sparkles, href: "/insight-generator" },
  { label: "OM Auto-Update", icon: Sparkles, href: "/om-update" },
  { label: "Pattern Analysis", icon: LineChart, href: "/analysis" },
  { label: "Advanced Pattern Lab", icon: Microscope, href: "/pattern-lab" },
  { label: "Seasonal Insights", icon: Sun, href: "/seasonal" },
  { label: "Long-Range Timeline", icon: TrendingUp, href: "/long-range-timeline" },
];

const SUPPORT_ITEMS = [
  { label: "Practitioner", icon: UserCircle, href: "/practitioner" },
  { label: "Pack Manager", icon: Layers, href: "/packs" },
  { label: "Routine Builder", icon: Clock, href: "/routines" },
  { label: "Template Builder", icon: Layers, href: "/templates" },
  { label: "Automations", icon: Zap, href: "/automations" },
  { label: "Shared Packs", icon: Share2, href: "/shared-packs" },
  { label: "Projects", icon: FolderKanban, href: "/projects" },
  { label: "Environments", icon: Map, href: "/environments" },
  { label: "Settings & Export", icon: Download, href: "/settings-export" },
];

const PRACTITIONER_TOOLS = [
  { label: "Client Profiles", icon: Users, href: "/profiles" },
];

interface CollapsibleSidebarGroupProps {
  title: string;
  items: Array<{ label: string; icon: typeof LayoutGrid; href: string }>;
  defaultOpen?: boolean;
  location: string;
  onNavClick: () => void;
}

function CollapsibleSidebarGroup({ 
  title, 
  items, 
  defaultOpen = false, 
  location, 
  onNavClick,
}: CollapsibleSidebarGroupProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <SidebarGroup className="py-1">
        <CollapsibleTrigger 
          className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label={`${title} section, ${isOpen ? 'expanded' : 'collapsed'}`}
          data-testid={`group-${title.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <span>{title}</span>
          <ChevronDown 
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180"
            )} 
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="animate-in fade-in duration-200">
          <SidebarGroupContent className="pt-1">
            <SidebarMenu>
              {items.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.label}
                      data-testid={`nav-${item.href.replace(/\//g, '') || 'dashboard'}`}
                    >
                      <Link href={item.href} onClick={onNavClick}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export function AppSidebar() {
  const [location] = useLocation();
  const { isPractitionerMode } = usePractitionerMode();
  const { setOpenMobile } = useSidebar();

  const handleNavClick = () => {
    setOpenMobile(false);
  };

  const supportItemsWithPractitioner = isPractitionerMode 
    ? [...SUPPORT_ITEMS, ...PRACTITIONER_TOOLS]
    : SUPPORT_ITEMS;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="gap-0">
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

        <CollapsibleSidebarGroup
          title="Regulation"
          items={REGULATION_ITEMS}
          defaultOpen={true}
          location={location}
          onNavClick={handleNavClick}
        />

        <CollapsibleSidebarGroup
          title="Daily Life"
          items={DAILY_LIFE_ITEMS}
          defaultOpen={false}
          location={location}
          onNavClick={handleNavClick}
        />

        <CollapsibleSidebarGroup
          title="Understanding"
          items={UNDERSTANDING_ITEMS}
          defaultOpen={false}
          location={location}
          onNavClick={handleNavClick}
        />

        <CollapsibleSidebarGroup
          title="Support"
          items={supportItemsWithPractitioner}
          defaultOpen={false}
          location={location}
          onNavClick={handleNavClick}
        />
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
