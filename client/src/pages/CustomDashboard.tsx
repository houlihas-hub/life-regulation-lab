import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription 
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  Settings2, 
  RotateCcw, 
  ChevronUp, 
  ChevronDown,
  LayoutGrid,
  Sun,
  Activity,
  Battery,
  Zap,
  Lightbulb,
  Heart,
  Clock,
  FlaskConical,
  TrendingUp,
  BookMarked
} from "lucide-react";
import { useDashboardConfig } from "@/hooks/use-dashboard-config";
import { widgetRegistry, getWidgetGridClass, WidgetConfig } from "@/lib/widget-registry";
import { getWidgetsByCategory } from "@/lib/register-widgets";
import { useShowMessageOnMount } from "@/components/ui/micro-message";

const ICON_MAP: Record<string, React.ReactNode> = {
  Sun: <Sun className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  Battery: <Battery className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Lightbulb: <Lightbulb className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Clock: <Clock className="w-4 h-4" />,
  FlaskConical: <FlaskConical className="w-4 h-4" />,
  TrendingUp: <TrendingUp className="w-4 h-4" />,
  BookMarked: <BookMarked className="w-4 h-4" />,
};

function WidgetRenderer({ config, onRemove, onResize }: { 
  config: WidgetConfig; 
  onRemove: () => void;
  onResize: (size: any) => void;
}) {
  const definition = widgetRegistry.get(config.type);
  
  if (!definition) {
    return (
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Widget not found: {config.type}</p>
      </Card>
    );
  }

  const WidgetComponent = definition.component;
  return <WidgetComponent config={config} onRemove={onRemove} onResize={onResize} />;
}

export default function CustomDashboard() {
  useShowMessageOnMount("dashboard_load");
  
  const { 
    getVisibleWidgets, 
    getAllWidgets,
    addWidget, 
    removeWidget, 
    resizeWidget,
    moveWidget,
    resetToDefault,
    hasWidget 
  } = useDashboardConfig();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);

  const visibleWidgets = getVisibleWidgets();
  const allWidgets = getAllWidgets();
  const widgetsByCategory = getWidgetsByCategory();

  const handleAddWidget = (type: string, defaultSize: any) => {
    addWidget(type, defaultSize);
    setIsAddDialogOpen(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-dashboard-title">
            Daily Check-In
          </h1>
          <p className="text-base text-muted-foreground mt-1" data-testid="text-dashboard-date">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-add-widget">
                <Plus className="w-4 h-4" />
                Add Widget
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Widget</DialogTitle>
                <DialogDescription>
                  Choose a widget to add to your dashboard
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                {Object.entries(widgetsByCategory).map(([category, widgets]) => (
                  <div key={category}>
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 capitalize">
                      {category}
                    </h4>
                    <div className="space-y-2">
                      {widgets.map(widget => {
                        const alreadyAdded = hasWidget(widget.type);
                        return (
                          <div 
                            key={widget.type}
                            className={`flex items-center gap-3 p-3 rounded-md border ${
                              alreadyAdded ? 'opacity-50' : 'hover-elevate cursor-pointer'
                            }`}
                            onClick={() => !alreadyAdded && handleAddWidget(widget.type, widget.defaultSize)}
                            data-testid={`widget-option-${widget.type}`}
                          >
                            <div className="shrink-0">
                              {ICON_MAP[widget.icon] || <LayoutGrid className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">{widget.title}</div>
                              <p className="text-xs text-muted-foreground">{widget.description}</p>
                            </div>
                            {alreadyAdded && (
                              <Badge variant="secondary" className="text-xs shrink-0">Added</Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-manage-widgets">
                <Settings2 className="w-4 h-4" />
                Manage
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Manage Widgets</DialogTitle>
                <DialogDescription>
                  Reorder or remove widgets from your dashboard
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 mt-4">
                {allWidgets.map((widget, index) => {
                  const definition = widgetRegistry.get(widget.type);
                  return (
                    <div 
                      key={widget.id}
                      className="flex items-center gap-2 p-2 rounded-md border"
                    >
                      <div className="flex flex-col gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          disabled={index === 0}
                          onClick={() => moveWidget(widget.id, 'up')}
                          data-testid={`button-move-up-${widget.id}`}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          disabled={index === allWidgets.length - 1}
                          onClick={() => moveWidget(widget.id, 'down')}
                          data-testid={`button-move-down-${widget.id}`}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{definition?.title || widget.type}</div>
                        <Badge variant="secondary" className="text-xs">{widget.size}</Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive shrink-0"
                        onClick={() => removeWidget(widget.id)}
                        data-testid={`button-remove-${widget.id}`}
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </div>
              <Separator className="my-4" />
              <Button 
                variant="outline" 
                className="w-full gap-2" 
                onClick={resetToDefault}
                data-testid="button-reset-dashboard"
              >
                <RotateCcw className="w-4 h-4" />
                Reset to Default Layout
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Widget Grid */}
      {visibleWidgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleWidgets.map(widget => (
            <div key={widget.id} className={getWidgetGridClass(widget.size)}>
              <WidgetRenderer 
                config={widget}
                onRemove={() => removeWidget(widget.id)}
                onResize={(size) => resizeWidget(widget.id, size)}
              />
            </div>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <LayoutGrid className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">No widgets yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add widgets to build your personalized dashboard
          </p>
          <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2" data-testid="button-add-first-widget">
            <Plus className="w-4 h-4" />
            Add Your First Widget
          </Button>
        </Card>
      )}
    </div>
  );
}
