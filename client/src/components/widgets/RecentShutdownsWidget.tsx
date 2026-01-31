import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertCircle } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useCycles } from "@/hooks/use-data";

export function RecentShutdownsWidget({ config, onRemove, onResize }: WidgetProps) {
  const { cycles } = useCycles();
  const recentCycles = cycles.slice(0, 5);

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMM d');
  };

  return (
    <WidgetWrapper
      title="Recent Shutdowns"
      icon={<Clock className="w-4 h-4 text-muted-foreground" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      {recentCycles.length > 0 ? (
        <div className="space-y-2">
          {recentCycles.map(cycle => (
            <div 
              key={cycle.id} 
              className="flex items-center gap-3 p-2 rounded-md bg-secondary/30"
              data-testid={`widget-cycle-${cycle.id}`}
            >
              <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{cycle.trigger || 'Unknown trigger'}</div>
                <div className="text-xs text-muted-foreground">{formatDate(cycle.date)}</div>
              </div>
              {cycle.state && (
                <Badge variant="outline" className="text-xs shrink-0">{cycle.state}</Badge>
              )}
            </div>
          ))}
          <Link href="/timeline">
            <Button variant="ghost" size="sm" className="w-full mt-1 text-primary text-xs" data-testid="widget-link-timeline">
              View full timeline
            </Button>
          </Link>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">No shutdowns logged yet.</p>
      )}
    </WidgetWrapper>
  );
}
