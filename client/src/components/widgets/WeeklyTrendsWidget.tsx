import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useWeeklyReview } from "@/hooks/use-data";

export function WeeklyTrendsWidget({ config, onRemove, onResize }: WidgetProps) {
  const { getWeeklyStats } = useWeeklyReview();
  const stats = getWeeklyStats();

  const getTrendIcon = (count: number) => {
    if (count > 3) return <TrendingUp className="w-4 h-4 text-red-500" />;
    if (count === 0) return <TrendingDown className="w-4 h-4 text-green-500" />;
    return <Minus className="w-4 h-4 text-amber-500" />;
  };

  return (
    <WidgetWrapper
      title="This Week"
      icon={getTrendIcon(stats.cycleCount)}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 rounded-md bg-secondary/30">
            <div className="text-2xl font-bold" data-testid="widget-weekly-cycles">{stats.cycleCount}</div>
            <div className="text-xs text-muted-foreground">Shutdowns</div>
          </div>
          <div className="text-center p-3 rounded-md bg-secondary/30">
            <div className="text-2xl font-bold" data-testid="widget-weekly-recovery">{stats.averageRecoveryTime}</div>
            <div className="text-xs text-muted-foreground">Avg Recovery</div>
          </div>
        </div>

        {stats.topTriggers.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Top Triggers</h4>
            <div className="flex flex-wrap gap-1.5">
              {stats.topTriggers.slice(0, 3).map(([trigger, count]) => (
                <Badge key={trigger} variant="outline" className="text-xs">
                  {trigger} ({count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Link href="/weekly-review">
          <Button variant="ghost" size="sm" className="w-full text-primary text-xs" data-testid="widget-link-weekly">
            Full weekly review
          </Button>
        </Link>
      </div>
    </WidgetWrapper>
  );
}
