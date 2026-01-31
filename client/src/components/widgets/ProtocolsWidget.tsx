import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookMarked, Sparkles, Hand, Ear, GitBranch } from "lucide-react";
import { WidgetProps } from "@/lib/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useProtocols } from "@/hooks/use-data";

export function ProtocolsWidget({ config, onRemove, onResize }: WidgetProps) {
  const { protocols } = useProtocols();
  
  const categoryCounts = {
    reset: protocols.filter(p => p.category === 'reset').length,
    grounding: protocols.filter(p => p.category === 'grounding').length,
    sensory: protocols.filter(p => p.category === 'sensory').length,
    rule: protocols.filter(p => p.category === 'rule').length,
  };

  const categoryIcons = {
    reset: <Sparkles className="w-3.5 h-3.5 text-blue-500" />,
    grounding: <Hand className="w-3.5 h-3.5 text-green-500" />,
    sensory: <Ear className="w-3.5 h-3.5 text-rose-500" />,
    rule: <GitBranch className="w-3.5 h-3.5 text-purple-500" />,
  };

  const categoryLabels = {
    reset: 'RESET',
    grounding: 'Grounding',
    sensory: 'Sensory',
    rule: 'Rules',
  };

  return (
    <WidgetWrapper
      title="Protocol Library"
      icon={<BookMarked className="w-4 h-4 text-blue-500" />}
      config={config}
      onRemove={onRemove}
      onResize={onResize}
      showControls={!!onRemove || !!onResize}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(categoryCounts).map(([cat, count]) => (
            <div key={cat} className="flex items-center gap-2 p-2 rounded-md bg-secondary/30">
              {categoryIcons[cat as keyof typeof categoryIcons]}
              <span className="text-sm font-medium">{count}</span>
              <span className="text-xs text-muted-foreground">{categoryLabels[cat as keyof typeof categoryLabels]}</span>
            </div>
          ))}
        </div>

        <Link href="/protocols">
          <Button variant="ghost" size="sm" className="w-full text-primary text-xs" data-testid="widget-link-all-protocols">
            Browse all protocols
          </Button>
        </Link>
      </div>
    </WidgetWrapper>
  );
}
