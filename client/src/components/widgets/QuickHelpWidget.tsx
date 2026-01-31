import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useCycles, useProtocols } from "@/hooks/use-data";

export function QuickHelpWidget({ config, onRemove, onResize }: WidgetProps) {
  const { cycles } = useCycles();
  const { getByCategory } = useProtocols();

  const recentResets = cycles
    .filter(c => c.whatHelped)
    .slice(0, 5)
    .map(c => c.whatHelped);

  const resetProtocols = getByCategory('reset').slice(0, 3);

  return (
    <WidgetWrapper
      title="What Might Help"
      icon={<Heart className="w-4 h-4 text-rose-500" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Quick Protocols</h4>
          <div className="space-y-2">
            {resetProtocols.length > 0 ? resetProtocols.map(p => (
              <div key={p.id} className="p-2 bg-secondary/30 rounded-md" data-testid={`widget-protocol-${p.id}`}>
                <div className="font-medium text-sm">{p.title}</div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{p.content}</p>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground">No protocols saved yet.</p>
            )}
          </div>
          <Link href="/protocols">
            <Button variant="ghost" size="sm" className="mt-2 text-primary text-xs" data-testid="widget-link-protocols">
              View all protocols
            </Button>
          </Link>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent RESET Actions</h4>
          <div className="flex flex-wrap gap-1.5">
            {recentResets.length > 0 ? recentResets.map((r, i) => (
              <Badge key={i} variant="secondary" className="text-xs" data-testid={`widget-reset-${i}`}>
                {r}
              </Badge>
            )) : (
              <p className="text-sm text-muted-foreground">No RESET actions logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </WidgetWrapper>
  );
}
