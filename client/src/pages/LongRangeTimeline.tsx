import { useState, useMemo } from "react";
import { 
  useSeasonalInsights, 
  useCycles, 
  useRoutines,
  useContexts,
  useExperiments,
  TimelineEvent
} from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  Clock,
  AlertTriangle,
  Zap,
  PlayCircle,
  ArrowRightLeft,
  Beaker,
  FileText,
  Filter,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  List,
  LayoutGrid
} from "lucide-react";
import { format, subDays, startOfDay, endOfDay, eachDayOfInterval, isSameDay } from "date-fns";

type EventType = TimelineEvent['type'];

const EVENT_TYPE_CONFIG: Record<EventType, { label: string; icon: typeof AlertTriangle; color: string; bgColor: string }> = {
  'shutdown': { label: 'Shutdown', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  'sensory-spike': { label: 'Sensory Spike', icon: Zap, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
  'routine-run': { label: 'Routine', icon: PlayCircle, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  'context-switch': { label: 'Context Switch', icon: ArrowRightLeft, color: 'text-green-500', bgColor: 'bg-green-500/10' },
  'experiment': { label: 'Experiment', icon: Beaker, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  'protocol-use': { label: 'Protocol', icon: FileText, color: 'text-teal-500', bgColor: 'bg-teal-500/10' },
  'capacity-check': { label: 'Capacity', icon: Clock, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10' },
  'cycle-phase': { label: 'Cycle Phase', icon: Calendar, color: 'text-pink-500', bgColor: 'bg-pink-500/10' },
  'medication': { label: 'Medication', icon: FileText, color: 'text-cyan-500', bgColor: 'bg-cyan-500/10' },
};

export default function LongRangeTimeline() {
  const { timeline, addTimelineEvent } = useSeasonalInsights();
  const { cycles } = useCycles();
  const { routines } = useRoutines();
  const { contexts, getContextHistory } = useContexts();
  const { experiments } = useExperiments();
  
  const contextHistory = getContextHistory(100);

  const [daysToShow, setDaysToShow] = useState(30);
  const [filterTypes, setFilterTypes] = useState<EventType[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');

  const today = new Date();
  const startDate = subDays(today, daysToShow);

  const aggregatedEvents = useMemo(() => {
    const events: TimelineEvent[] = [...timeline];

    cycles.forEach(cycle => {
      const hasShutdown = cycle.resetNotes?.toLowerCase().includes('shutdown') ||
                          cycle.whatHelped?.toLowerCase().includes('shutdown') ||
                          cycle.traceNotes?.toLowerCase().includes('shutdown');
      if (hasShutdown) {
        events.push({
          id: `shutdown-${cycle.id}`,
          timestamp: cycle.date,
          type: 'shutdown',
          title: 'Shutdown Episode',
          description: cycle.traceNotes?.substring(0, 100) || undefined,
          severity: 4,
          relatedIds: [cycle.id],
        });
      }
    });

    contextHistory?.forEach((entry, i) => {
      const context = entry.context;
      if (context) {
        events.push({
          id: `context-${i}`,
          timestamp: entry.timestamp,
          type: 'context-switch',
          title: `Switched to ${context.name}`,
          relatedIds: [context.id],
        });
      }
    });

    experiments.forEach((exp: any) => {
      if (exp.startDate) {
        events.push({
          id: `exp-${exp.id}`,
          timestamp: exp.startDate,
          type: 'experiment',
          title: exp.name || exp.title || 'Experiment',
          description: exp.hypothesis?.substring(0, 100) || exp.description?.substring(0, 100) || undefined,
          relatedIds: [exp.id],
        });
      }
    });

    return events
      .filter(e => {
        const eventDate = new Date(e.timestamp);
        return eventDate >= startDate && eventDate <= today;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [timeline, cycles, contextHistory, contexts, experiments, startDate, today]);

  const filteredEvents = useMemo(() => {
    return aggregatedEvents.filter(e => {
      if (filterTypes.length > 0 && !filterTypes.includes(e.type)) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return e.title.toLowerCase().includes(query) || 
               e.description?.toLowerCase().includes(query);
      }
      return true;
    });
  }, [aggregatedEvents, filterTypes, searchQuery]);

  const eventsByDay = useMemo(() => {
    const days = eachDayOfInterval({ start: startDate, end: today }).reverse();
    return days.map(day => ({
      date: day,
      events: filteredEvents.filter(e => isSameDay(new Date(e.timestamp), day)),
    })).filter(d => d.events.length > 0 || viewMode === 'grid');
  }, [filteredEvents, startDate, today, viewMode]);

  const toggleFilter = (type: EventType) => {
    setFilterTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const eventCounts = useMemo(() => {
    return Object.keys(EVENT_TYPE_CONFIG).reduce((acc, type) => {
      acc[type as EventType] = aggregatedEvents.filter(e => e.type === type).length;
      return acc;
    }, {} as Record<EventType, number>);
  }, [aggregatedEvents]);

  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-timeline-title">
            <Calendar className="h-6 w-6" />
            Long-Range Timeline
          </h1>
          <p className="text-muted-foreground">
            View patterns across {daysToShow} days
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setDaysToShow(Math.max(7, daysToShow - 7))}
            title="Zoom in"
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Badge variant="secondary">{daysToShow} days</Badge>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setDaysToShow(Math.min(365, daysToShow + 30))}
            title="Zoom out"
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
            data-testid="button-view-list"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
            data-testid="button-view-grid"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Card className="lg:w-64 shrink-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filter Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Input
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mb-3"
              data-testid="input-search-events"
            />
            {Object.entries(EVENT_TYPE_CONFIG).map(([type, config]) => {
              const TypeIcon = config.icon;
              const count = eventCounts[type as EventType];
              const isActive = filterTypes.length === 0 || filterTypes.includes(type as EventType);
              return (
                <Button
                  key={type}
                  variant={filterTypes.includes(type as EventType) ? 'default' : 'ghost'}
                  size="sm"
                  className={`w-full justify-between ${!isActive ? 'opacity-50' : ''}`}
                  onClick={() => toggleFilter(type as EventType)}
                  data-testid={`button-filter-${type}`}
                >
                  <span className="flex items-center gap-2">
                    <TypeIcon className={`h-4 w-4 ${config.color}`} />
                    {config.label}
                  </span>
                  <Badge variant="secondary" className="text-xs">{count}</Badge>
                </Button>
              );
            })}
            {filterTypes.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2"
                onClick={() => setFilterTypes([])}
                data-testid="button-clear-filters"
              >
                Clear filters
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="flex-1 space-y-4">
          {viewMode === 'list' ? (
            eventsByDay.filter(d => d.events.length > 0).map(({ date, events }) => (
              <div key={date.toISOString()} className="space-y-2">
                <div className="flex items-center gap-2 sticky top-0 bg-background py-2 z-10">
                  <Badge variant="outline" className="font-medium">
                    {format(date, 'EEEE, MMM d')}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {events.length} event{events.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="space-y-2 pl-4 border-l-2 border-muted">
                  {events.map(event => {
                    const config = EVENT_TYPE_CONFIG[event.type];
                    const TypeIcon = config.icon;
                    return (
                      <Card key={event.id} className={`${config.bgColor} border-l-4`} style={{ borderLeftColor: `var(--${config.color.replace('text-', '')})` }}>
                        <CardContent className="p-3">
                          <div className="flex items-start gap-3">
                            <TypeIcon className={`h-5 w-5 mt-0.5 ${config.color}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium">{event.title}</span>
                                <Badge variant="secondary" className="text-xs">
                                  {format(new Date(event.timestamp), 'h:mm a')}
                                </Badge>
                                {event.severity && (
                                  <Badge 
                                    variant="outline" 
                                    className={event.severity >= 4 ? 'text-red-500 border-red-500' : ''}
                                  >
                                    Severity: {event.severity}
                                  </Badge>
                                )}
                              </div>
                              {event.description && (
                                <p className="text-sm text-muted-foreground mt-1 truncate">
                                  {event.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground p-1">
                  {day}
                </div>
              ))}
              {eventsByDay.map(({ date, events }) => {
                const hasShutdown = events.some(e => e.type === 'shutdown');
                const hasSensory = events.some(e => e.type === 'sensory-spike');
                return (
                  <div
                    key={date.toISOString()}
                    className={`aspect-square p-1 rounded border ${
                      hasShutdown ? 'bg-red-500/20 border-red-500' :
                      hasSensory ? 'bg-purple-500/20 border-purple-500' :
                      events.length > 0 ? 'bg-muted border-muted' :
                      'border-muted/50'
                    }`}
                    title={`${format(date, 'MMM d')}: ${events.length} events`}
                  >
                    <div className="text-xs text-center">
                      {format(date, 'd')}
                    </div>
                    {events.length > 0 && (
                      <div className="flex flex-wrap gap-0.5 justify-center mt-0.5">
                        {events.slice(0, 3).map(e => {
                          const config = EVENT_TYPE_CONFIG[e.type];
                          return (
                            <div
                              key={e.id}
                              className={`w-1.5 h-1.5 rounded-full ${config.color.replace('text-', 'bg-')}`}
                            />
                          );
                        })}
                        {events.length > 3 && (
                          <span className="text-[8px] text-muted-foreground">+{events.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {filteredEvents.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">No events found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || filterTypes.length > 0 
                    ? 'Try adjusting your filters or search query'
                    : 'Events will appear here as you use the app'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
