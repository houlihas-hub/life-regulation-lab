import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, Zap, RotateCcw, CheckCircle, RefreshCw } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";

export function QuickActionsWidget({ config, onRemove, onResize }: WidgetProps) {
  return (
    <WidgetWrapper
      title="Quick Actions"
      icon={<Activity className="w-4 h-4 text-primary" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="flex flex-wrap gap-2">
        <Link href="/regulation-loop">
          <Button size="sm" className="gap-2" data-testid="widget-btn-regulation-loop">
            <RefreshCw className="w-4 h-4" />
            Regulation Loop
          </Button>
        </Link>
        <Link href="/cycle/new?step=trace">
          <Button variant="outline" size="sm" className="gap-2" data-testid="widget-btn-trace">
            <Zap className="w-4 h-4" />
            TRACE
          </Button>
        </Link>
        <Link href="/cycle/new?step=reset">
          <Button variant="outline" size="sm" className="gap-2" data-testid="widget-btn-reset">
            <RotateCcw className="w-4 h-4" />
            RESET
          </Button>
        </Link>
        <Link href="/cycle/new?step=clear">
          <Button variant="outline" size="sm" className="gap-2" data-testid="widget-btn-clear">
            <CheckCircle className="w-4 h-4" />
            CLEAR
          </Button>
        </Link>
        <Link href="/cycle/new">
          <Button variant="outline" size="sm" className="gap-2" data-testid="widget-btn-full-cycle">
            Full Cycle
          </Button>
        </Link>
      </div>
    </WidgetWrapper>
  );
}
