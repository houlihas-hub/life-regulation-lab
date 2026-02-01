import { useState } from "react";
import { useCycles, useBodyFactors, useSubscription, BodyFactorEntry } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { PaywallGate } from "@/components/PaywallGate";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { 
  CalendarDays, 
  ChevronLeft, 
  ChevronRight, 
  Activity,
  Clock,
  X
} from "lucide-react";
import { Cycle } from "@shared/schema";

export default function ShutdownCalendar() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('shutdown_calendar')) {
    return <PaywallGate featureId="shutdown_calendar"><div /></PaywallGate>;
  }
  const { cycles } = useCycles();
  const { entries: bodyFactors } = useBodyFactors();
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCycle, setSelectedCycle] = useState<Cycle | null>(null);
  const [showBodyFactors, setShowBodyFactors] = useState(true);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get cycles by date
  const getCyclesForDay = (date: Date): Cycle[] => {
    return cycles.filter(c => isSameDay(new Date(c.date), date));
  };

  // Get body factor for date
  const getBodyFactorForDay = (date: Date): BodyFactorEntry | undefined => {
    return bodyFactors.find(bf => isSameDay(new Date(bf.date), date));
  };

  // Calculate capacity from body factors
  const getCapacity = (bf: BodyFactorEntry): number => {
    return Math.round(
      ((bf.sleep + bf.food + bf.hydration + (6 - bf.sensoryLoad) + (6 - bf.socialLoad)) / 25) * 100
    );
  };

  const getCapacityColor = (capacity: number): string => {
    if (capacity >= 70) return "bg-green-100 dark:bg-green-900/30";
    if (capacity >= 40) return "bg-amber-100 dark:bg-amber-900/30";
    return "bg-red-100 dark:bg-red-900/30";
  };

  const getSeverityColor = (cycleCount: number): string => {
    if (cycleCount === 0) return "";
    if (cycleCount === 1) return "bg-rose-200 dark:bg-rose-800";
    if (cycleCount === 2) return "bg-rose-400 dark:bg-rose-700";
    return "bg-rose-600 dark:bg-rose-600";
  };

  // Weekday headers
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Pad days to start on correct weekday
  const startPadding = monthStart.getDay();
  const paddedDays = [...Array(startPadding).fill(null), ...days];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
            <CalendarDays className="w-8 h-8 text-primary" />
            Rest Calendar
          </h1>
          <p className="text-muted-foreground mt-2">See how things have been going. No judgement here.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            data-testid="button-prev-month"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-lg font-semibold min-w-36 text-center" data-testid="text-current-month">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            data-testid="button-next-month"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Legend & Toggle */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Legend:</span>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-rose-200 dark:bg-rose-800" />
                <span className="text-sm">1 shutdown</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-rose-400 dark:bg-rose-700" />
                <span className="text-sm">2 shutdowns</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-rose-600" />
                <span className="text-sm">3+ shutdowns</span>
              </div>
            </div>
            <Button 
              variant={showBodyFactors ? "secondary" : "outline"} 
              size="sm"
              onClick={() => setShowBodyFactors(!showBodyFactors)}
              data-testid="button-toggle-body-factors"
            >
              {showBodyFactors ? "Hide" : "Show"} Body Factors
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-4">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekdays.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {paddedDays.map((day, i) => {
              if (!day) {
                return <div key={`empty-${i}`} className="aspect-square" />;
              }

              const dayCycles = getCyclesForDay(day);
              const bodyFactor = getBodyFactorForDay(day);
              const isToday = isSameDay(day, new Date());
              const capacity = bodyFactor ? getCapacity(bodyFactor) : null;

              return (
                <div
                  key={day.toISOString()}
                  className={`
                    aspect-square p-1 rounded-lg border border-border cursor-pointer
                    transition-all hover:border-primary/50
                    ${isToday ? "ring-2 ring-primary" : ""}
                    ${showBodyFactors && bodyFactor ? getCapacityColor(capacity!) : ""}
                    ${getSeverityColor(dayCycles.length)}
                  `}
                  onClick={() => dayCycles.length > 0 && setSelectedCycle(dayCycles[0])}
                  data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                >
                  <div className="flex flex-col h-full">
                    <span className={`text-xs font-medium ${isToday ? "text-primary" : ""}`}>
                      {format(day, "d")}
                    </span>
                    {dayCycles.length > 0 && (
                      <div className="flex-1 flex items-center justify-center">
                        <Activity className="w-4 h-4 text-rose-700 dark:text-rose-300" />
                      </div>
                    )}
                    {showBodyFactors && capacity !== null && (
                      <span className="text-[10px] text-muted-foreground text-center">
                        {capacity}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Month Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Month Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-month-shutdowns">
                {cycles.filter(c => isSameMonth(new Date(c.date), currentMonth)).length}
              </div>
              <p className="text-sm text-muted-foreground">Total Shutdowns</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-500" data-testid="text-month-days-tracked">
                {bodyFactors.filter(bf => isSameMonth(new Date(bf.date), currentMonth)).length}
              </div>
              <p className="text-sm text-muted-foreground">Days Tracked</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-rose-500" data-testid="text-shutdown-days">
                {new Set(cycles.filter(c => isSameMonth(new Date(c.date), currentMonth)).map(c => new Date(c.date).toDateString())).size}
              </div>
              <p className="text-sm text-muted-foreground">Shutdown Days</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500" data-testid="text-clear-days">
                {days.length - new Set(cycles.filter(c => isSameMonth(new Date(c.date), currentMonth)).map(c => new Date(c.date).toDateString())).size}
              </div>
              <p className="text-sm text-muted-foreground">Clear Days</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cycle Detail Modal */}
      <Dialog open={!!selectedCycle} onOpenChange={() => setSelectedCycle(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Cycle Details
            </DialogTitle>
          </DialogHeader>
          {selectedCycle && (
            <div className="space-y-4 py-4">
              <div className="text-sm text-muted-foreground">
                {format(new Date(selectedCycle.date), "EEEE, MMMM d, yyyy 'at' h:mm a")}
              </div>

              {selectedCycle.trigger && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">Trigger</h4>
                  <p className="font-medium" data-testid="text-modal-trigger">{selectedCycle.trigger}</p>
                </div>
              )}

              {selectedCycle.state && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">State</h4>
                  <Badge variant="secondary" data-testid="text-modal-state">{selectedCycle.state}</Badge>
                </div>
              )}

              {selectedCycle.recoveryDuration && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span data-testid="text-modal-recovery">Recovery: {selectedCycle.recoveryDuration}</span>
                </div>
              )}

              {selectedCycle.tags && selectedCycle.tags.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCycle.tags.map((tag: string, i: number) => (
                      <Badge key={i} variant="outline" data-testid={`tag-${i}`}>{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedCycle.whatHelped && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">What Helped</h4>
                  <p className="text-sm" data-testid="text-modal-helped">{selectedCycle.whatHelped}</p>
                </div>
              )}

              {selectedCycle.insights && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                  <h4 className="text-sm font-semibold mb-1">Insights</h4>
                  <p className="text-sm" data-testid="text-modal-insights">{selectedCycle.insights}</p>
                </div>
              )}

              <DialogClose asChild>
                <Button variant="outline" className="w-full" data-testid="button-close-modal">
                  Close
                </Button>
              </DialogClose>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
