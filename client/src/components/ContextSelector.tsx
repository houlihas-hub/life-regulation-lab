import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Home, 
  Briefcase, 
  Plane, 
  Users, 
  Battery, 
  AlertTriangle,
  MapPin,
  Check,
  Plus,
  ChevronDown,
  X
} from "lucide-react";
import { useContexts, UserContext, ContextType } from "@/hooks/use-data";
import { cn } from "@/lib/utils";

const CONTEXT_ICONS: Record<ContextType, typeof Home> = {
  home: Home,
  work: Briefcase,
  travel: Plane,
  social: Users,
  recovery: Battery,
  "shutdown-risk": AlertTriangle,
  custom: MapPin,
};

const CONTEXT_COLORS: Record<string, string> = {
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  slate: "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  purple: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800",
  green: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800",
};

const RISK_COLORS: Record<string, string> = {
  low: "text-green-600 dark:text-green-400",
  moderate: "text-amber-600 dark:text-amber-400",
  high: "text-orange-600 dark:text-orange-400",
  critical: "text-red-600 dark:text-red-400",
};

interface ContextSelectorProps {
  compact?: boolean;
  onCreateNew?: () => void;
}

export function ContextSelector({ compact = false, onCreateNew }: ContextSelectorProps) {
  const [open, setOpen] = useState(false);
  const { contexts, activeContext, setActiveContext } = useContexts();

  const handleSelect = (context: UserContext) => {
    setActiveContext(context.id);
    setOpen(false);
  };

  const handleClear = () => {
    setActiveContext(null);
    setOpen(false);
  };

  const Icon = activeContext ? CONTEXT_ICONS[activeContext.type] : MapPin;
  const colorClass = activeContext ? CONTEXT_COLORS[activeContext.color] || CONTEXT_COLORS.blue : "";

  if (compact) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={activeContext ? "outline" : "ghost"}
            size="sm"
            className={cn(
              "gap-1.5",
              activeContext && colorClass
            )}
            data-testid="button-context-selector-compact"
          >
            <Icon className="h-4 w-4" />
            {activeContext ? activeContext.name : "Context"}
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-2" align="start">
          <ContextList 
            contexts={contexts} 
            activeContext={activeContext} 
            onSelect={handleSelect}
            onClear={handleClear}
            onCreateNew={onCreateNew}
          />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Card className="border-dashed">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-muted-foreground">Current Context</h3>
          {activeContext && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-muted-foreground"
              onClick={handleClear}
              data-testid="button-clear-context"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
        
        {activeContext ? (
          <div 
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border",
              colorClass
            )}
          >
            <Icon className="h-5 w-5" />
            <div className="flex-1 min-w-0">
              <div className="font-medium">{activeContext.name}</div>
              <div className="text-xs opacity-75 truncate">{activeContext.description}</div>
            </div>
            {activeContext.riskLevel !== "low" && (
              <Badge variant="outline" className={cn("text-xs", RISK_COLORS[activeContext.riskLevel])}>
                {activeContext.riskLevel}
              </Badge>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No context selected</p>
            <p className="text-xs mt-1">Select a context to get tailored suggestions</p>
          </div>
        )}

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full mt-3"
              data-testid="button-change-context"
            >
              {activeContext ? "Switch Context" : "Select Context"}
              <ChevronDown className="h-4 w-4 ml-2" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-2" align="center">
            <ContextList 
              contexts={contexts} 
              activeContext={activeContext} 
              onSelect={handleSelect}
              onClear={handleClear}
              onCreateNew={onCreateNew}
            />
          </PopoverContent>
        </Popover>
      </CardContent>
    </Card>
  );
}

interface ContextListProps {
  contexts: UserContext[];
  activeContext: UserContext | null;
  onSelect: (context: UserContext) => void;
  onClear: () => void;
  onCreateNew?: () => void;
}

function ContextList({ contexts, activeContext, onSelect, onClear, onCreateNew }: ContextListProps) {
  const builtIn = contexts.filter(c => c.isBuiltIn);
  const custom = contexts.filter(c => !c.isBuiltIn);

  return (
    <div className="space-y-2">
      {activeContext && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          onClick={onClear}
          data-testid="button-clear-context-list"
        >
          <X className="h-4 w-4 mr-2" />
          Clear current context
        </Button>
      )}

      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground px-2 py-1">Contexts</p>
        {builtIn.map(context => (
          <ContextItem 
            key={context.id} 
            context={context} 
            isActive={activeContext?.id === context.id}
            onSelect={onSelect}
          />
        ))}
      </div>

      {custom.length > 0 && (
        <div className="space-y-1 pt-2 border-t">
          <p className="text-xs font-medium text-muted-foreground px-2 py-1">Custom Contexts</p>
          {custom.map(context => (
            <ContextItem 
              key={context.id} 
              context={context} 
              isActive={activeContext?.id === context.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      {onCreateNew && (
        <div className="pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onCreateNew}
            data-testid="button-create-context"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create custom context
          </Button>
        </div>
      )}
    </div>
  );
}

interface ContextItemProps {
  context: UserContext;
  isActive: boolean;
  onSelect: (context: UserContext) => void;
}

function ContextItem({ context, isActive, onSelect }: ContextItemProps) {
  const Icon = CONTEXT_ICONS[context.type];
  const colorClass = CONTEXT_COLORS[context.color] || CONTEXT_COLORS.blue;

  return (
    <button
      className={cn(
        "w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors",
        "hover-elevate",
        isActive && colorClass
      )}
      onClick={() => onSelect(context)}
      data-testid={`button-context-${context.id}`}
    >
      <div className={cn(
        "p-1.5 rounded",
        !isActive && "bg-muted"
      )}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium">{context.name}</div>
        <div className="text-xs text-muted-foreground truncate">{context.description}</div>
      </div>
      {isActive && (
        <Check className="h-4 w-4 text-primary" />
      )}
      {context.riskLevel === "critical" && !isActive && (
        <AlertTriangle className="h-4 w-4 text-red-500" />
      )}
    </button>
  );
}

export function ContextBadge() {
  const { activeContext } = useContexts();
  
  if (!activeContext) return null;

  const Icon = CONTEXT_ICONS[activeContext.type];
  const colorClass = CONTEXT_COLORS[activeContext.color] || CONTEXT_COLORS.blue;

  return (
    <Badge 
      variant="outline" 
      className={cn("gap-1", colorClass)}
      data-testid="badge-current-context"
    >
      <Icon className="h-3 w-3" />
      {activeContext.name}
    </Badge>
  );
}
