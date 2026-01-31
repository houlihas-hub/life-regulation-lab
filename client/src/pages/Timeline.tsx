import { useState } from "react";
import { useCycles } from "@/hooks/use-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format, formatDistanceToNow } from "date-fns";
import { Cycle } from "@shared/schema";
import { Clock, ArrowRight, Zap, AlertCircle, CheckCircle } from "lucide-react";

export default function Timeline() {
  const { cycles } = useCycles();
  const [selectedCycle, setSelectedCycle] = useState<Cycle | null>(null);

  // Calculate severity based on recovery duration and state
  const getSeverityColor = (cycle: Cycle) => {
    const duration = cycle.recoveryDuration?.toLowerCase() || '';
    const state = cycle.state?.toLowerCase() || '';
    
    // High severity indicators
    if (state.includes('shutdown') || state.includes('meltdown') || duration.includes('hour')) {
      return 'border-l-red-500 bg-red-50/50 dark:bg-red-950/20';
    }
    // Medium severity
    if (state.includes('overwhelm') || duration.includes('30') || duration.includes('45')) {
      return 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20';
    }
    // Lower severity
    return 'border-l-green-500 bg-green-50/50 dark:bg-green-950/20';
  };

  const getSeverityBadge = (cycle: Cycle) => {
    const duration = cycle.recoveryDuration?.toLowerCase() || '';
    const state = cycle.state?.toLowerCase() || '';
    
    if (state.includes('shutdown') || state.includes('meltdown') || duration.includes('hour')) {
      return <Badge variant="destructive" className="text-xs">High Impact</Badge>;
    }
    if (state.includes('overwhelm') || duration.includes('30') || duration.includes('45')) {
      return <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">Moderate</Badge>;
    }
    return <Badge variant="secondary" className="text-xs">Low Impact</Badge>;
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Shutdown Timeline</h1>
        <p className="text-muted-foreground mt-2">Visual history of your TRACE → RESET → CLEAR cycles</p>
      </div>

      {cycles.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No cycles logged yet. Start by logging your first cycle.</p>
        </Card>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-4">
            {cycles.map((cycle, index) => (
              <div key={cycle.id} className="relative pl-12 md:pl-20">
                {/* Timeline dot */}
                <div className="absolute left-2 md:left-6 w-5 h-5 rounded-full bg-primary border-4 border-background shadow-md" />

                <Card 
                  className={`border-l-4 cursor-pointer transition-all hover:shadow-md ${getSeverityColor(cycle)}`}
                  onClick={() => setSelectedCycle(cycle)}
                  data-testid={`timeline-entry-${cycle.id}`}
                >
                  <CardContent className="p-4 md:p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <Clock className="w-4 h-4" />
                          {format(new Date(cycle.date), "PPP 'at' p")}
                          <span className="text-xs">({formatDistanceToNow(new Date(cycle.date))} ago)</span>
                        </div>
                        
                        <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500" />
                          {cycle.trigger || "Untitled Trigger"}
                        </h3>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <AlertCircle className="w-4 h-4 text-muted-foreground" />
                          <span className="text-primary font-medium">{cycle.state || "Unknown state"}</span>
                        </div>

                        {cycle.recoveryDuration && (
                          <p className="text-sm text-muted-foreground mt-2">
                            Recovery: {cycle.recoveryDuration}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        {getSeverityBadge(cycle)}
                        <div className="flex flex-wrap gap-1 justify-end">
                          {cycle.tags?.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Mini visualization of the cycle */}
                    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 rounded">
                        <Zap className="w-3 h-3" /> TRACE
                      </span>
                      <ArrowRight className="w-3 h-3" />
                      <span className="flex items-center gap-1 px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded">
                        <Clock className="w-3 h-3" /> RESET
                      </span>
                      <ArrowRight className="w-3 h-3" />
                      <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded">
                        <CheckCircle className="w-3 h-3" /> CLEAR
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedCycle} onOpenChange={() => setSelectedCycle(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Cycle Details
            </DialogTitle>
          </DialogHeader>
          
          {selectedCycle && (
            <div className="space-y-6 py-4">
              <div className="text-sm text-muted-foreground">
                {format(new Date(selectedCycle.date), "PPPP 'at' p")}
              </div>

              {/* TRACE */}
              <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900">
                <h4 className="font-bold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" /> TRACE
                </h4>
                <div className="grid gap-2 text-sm">
                  <div><span className="font-medium">Trigger:</span> {selectedCycle.trigger || "—"}</div>
                  <div><span className="font-medium">State:</span> {selectedCycle.state || "—"}</div>
                  <div><span className="font-medium">Early Signs:</span> {selectedCycle.earlySigns || "—"}</div>
                  <div><span className="font-medium">Body Factors:</span> {selectedCycle.bodyFactors || "—"}</div>
                </div>
              </div>

              {/* RESET */}
              <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-100 dark:border-amber-900">
                <h4 className="font-bold text-amber-700 dark:text-amber-400 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> RESET
                </h4>
                <div className="grid gap-2 text-sm">
                  <div><span className="font-medium">Action:</span> {selectedCycle.stabilisingAction || "—"}</div>
                  <div><span className="font-medium text-green-600">What Helped:</span> {selectedCycle.whatHelped || "—"}</div>
                  <div><span className="font-medium text-red-600">What Didn't:</span> {selectedCycle.whatDidnt || "—"}</div>
                  <div><span className="font-medium">Recovery Duration:</span> {selectedCycle.recoveryDuration || "—"}</div>
                </div>
              </div>

              {/* CLEAR */}
              <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900">
                <h4 className="font-bold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> CLEAR
                </h4>
                <div className="grid gap-2 text-sm">
                  <div><span className="font-medium">Re-entry Conditions:</span> {selectedCycle.reEntryConditions || "—"}</div>
                  <div><span className="font-medium">Returned To:</span> {selectedCycle.returnedTo || "—"}</div>
                  <div><span className="font-medium">Insights:</span> {selectedCycle.insights || "—"}</div>
                </div>
              </div>

              {selectedCycle.tags && selectedCycle.tags.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {selectedCycle.tags.map(tag => (
                    <Badge key={tag} variant="secondary">#{tag}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
