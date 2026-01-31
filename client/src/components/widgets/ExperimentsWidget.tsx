import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Play, Check, X } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useExperiments } from "@/hooks/use-data";

export function ExperimentsWidget({ config, onRemove, onResize }: WidgetProps) {
  const { experiments } = useExperiments();
  
  const active = experiments.filter(e => e.status === 'active');
  const completed = experiments.filter(e => e.status === 'completed').length;
  const abandoned = experiments.filter(e => e.status === 'abandoned').length;

  return (
    <WidgetWrapper
      title="Experiments"
      icon={<FlaskConical className="w-4 h-4 text-purple-500" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-medium">{active.length}</span>
            <span className="text-muted-foreground">Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-green-500" />
            <span className="font-medium">{completed}</span>
            <span className="text-muted-foreground">Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <X className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="font-medium">{abandoned}</span>
            <span className="text-muted-foreground">Abandoned</span>
          </div>
        </div>

        {active.length > 0 && (
          <div className="space-y-1.5">
            {active.slice(0, 3).map(exp => (
              <div key={exp.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary/30" data-testid={`widget-exp-${exp.id}`}>
                <Badge variant="outline" className="shrink-0 text-xs">Active</Badge>
                <span className="text-sm truncate">{exp.name}</span>
              </div>
            ))}
          </div>
        )}

        <Link href="/experiments">
          <Button variant="ghost" size="sm" className="w-full text-primary text-xs" data-testid="widget-link-experiments">
            {active.length > 0 ? 'View all experiments' : 'Start an experiment'}
          </Button>
        </Link>
      </div>
    </WidgetWrapper>
  );
}
