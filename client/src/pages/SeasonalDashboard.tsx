import { useState, useMemo } from "react";
import { 
  useSeasonalInsights, 
  useBodyFactors, 
  useCycles,
  useContexts,
  SeasonalTimeRange,
  SeasonalPatternType,
  TrendDirection
} from "@/hooks/use-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  Brain,
  Zap,
  Clock,
  CheckCircle,
  XCircle,
  Pin,
  Eye,
  Anchor,
  Sun,
  Moon,
  Snowflake,
  Leaf,
  AlertTriangle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight
} from "lucide-react";
import { format, subDays, subMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";

const TIME_RANGE_CONFIG: Record<SeasonalTimeRange, { label: string; days: number }> = {
  week: { label: 'This Week', days: 7 },
  month: { label: 'This Month', days: 30 },
  season: { label: 'This Season', days: 90 },
  year: { label: 'This Year', days: 365 },
};

const PATTERN_TYPE_CONFIG: Record<SeasonalPatternType, { label: string; icon: typeof Activity; color: string }> = {
  'energy-trend': { label: 'Energy', icon: Zap, color: 'text-amber-500' },
  'sensory-trend': { label: 'Sensory', icon: Brain, color: 'text-purple-500' },
  'shutdown-cluster': { label: 'Shutdowns', icon: AlertTriangle, color: 'text-red-500' },
  'overwhelm-cycle': { label: 'Overwhelm', icon: Activity, color: 'text-orange-500' },
  'routine-stability': { label: 'Routines', icon: Clock, color: 'text-blue-500' },
  'context-usage': { label: 'Context', icon: Calendar, color: 'text-green-500' },
  'medication-correlation': { label: 'Medication', icon: Activity, color: 'text-pink-500' },
  'cycle-correlation': { label: 'Cycle', icon: Moon, color: 'text-indigo-500' },
};

const TREND_CONFIG: Record<TrendDirection, { icon: typeof TrendingUp; color: string; label: string }> = {
  improving: { icon: TrendingUp, color: 'text-green-500', label: 'Improving' },
  stable: { icon: Minus, color: 'text-blue-500', label: 'Stable' },
  declining: { icon: TrendingDown, color: 'text-red-500', label: 'Declining' },
  fluctuating: { icon: Activity, color: 'text-amber-500', label: 'Fluctuating' },
};

export default function SeasonalDashboard() {
  const { 
    insights, 
    anchors, 
    patterns,
    pinnedInsights,
    newInsights,
    activeAnchors,
    updateInsightStatus,
    deleteInsight,
    getActiveAnchorsForDate,
    toggleAnchor,
  } = useSeasonalInsights();
  const { entries: bodyFactors } = useBodyFactors();
  const { cycles } = useCycles();
  const { contexts } = useContexts();

  const [selectedTimeRange, setSelectedTimeRange] = useState<SeasonalTimeRange>('month');
  const [selectedPatternType, setSelectedPatternType] = useState<SeasonalPatternType | 'all'>('all');

  const today = new Date();
  const activeAnchorsToday = getActiveAnchorsForDate(today);

  const currentSeason = useMemo(() => {
    const month = today.getMonth() + 1;
    if (month >= 3 && month <= 5) return { name: 'Spring', icon: Leaf, color: 'text-green-500' };
    if (month >= 6 && month <= 8) return { name: 'Summer', icon: Sun, color: 'text-amber-500' };
    if (month >= 9 && month <= 11) return { name: 'Fall', icon: Leaf, color: 'text-orange-500' };
    return { name: 'Winter', icon: Snowflake, color: 'text-blue-400' };
  }, [today]);

  const dateRangeStart = useMemo(() => {
    return subDays(today, TIME_RANGE_CONFIG[selectedTimeRange].days);
  }, [selectedTimeRange, today]);

  const energyTrend = useMemo(() => {
    const rangeFactors = bodyFactors.filter(bf => {
      const date = new Date(bf.date);
      return date >= dateRangeStart && date <= today;
    });

    if (rangeFactors.length < 2) return null;

    const sorted = rangeFactors.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));

    const firstAvg = firstHalf.reduce((sum, f) => sum + (f.sleep + f.food + f.hydration) / 3, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, f) => sum + (f.sleep + f.food + f.hydration) / 3, 0) / secondHalf.length;

    const diff = secondAvg - firstAvg;
    let direction: TrendDirection;
    if (diff > 0.3) direction = 'improving';
    else if (diff < -0.3) direction = 'declining';
    else if (Math.abs(diff) < 0.1) direction = 'stable';
    else direction = 'fluctuating';

    return {
      direction,
      average: secondAvg,
      change: diff,
      dataPoints: rangeFactors.length,
    };
  }, [bodyFactors, dateRangeStart, today]);

  const sensoryTrend = useMemo(() => {
    const rangeFactors = bodyFactors.filter(bf => {
      const date = new Date(bf.date);
      return date >= dateRangeStart && date <= today;
    });

    if (rangeFactors.length < 2) return null;

    const avgLoad = rangeFactors.reduce((sum, f) => sum + f.sensoryLoad, 0) / rangeFactors.length;
    const variance = rangeFactors.reduce((sum, f) => sum + Math.pow(f.sensoryLoad - avgLoad, 2), 0) / rangeFactors.length;

    let direction: TrendDirection;
    if (variance > 1.5) direction = 'fluctuating';
    else if (avgLoad > 3.5) direction = 'declining';
    else if (avgLoad < 2.5) direction = 'improving';
    else direction = 'stable';

    return {
      direction,
      average: avgLoad,
      variance,
      dataPoints: rangeFactors.length,
    };
  }, [bodyFactors, dateRangeStart, today]);

  const shutdownCount = useMemo(() => {
    return cycles.filter(c => {
      const cycleDate = new Date(c.date);
      const hasShutdownMention = c.resetNotes?.toLowerCase().includes('shutdown') ||
                                  c.whatHelped?.toLowerCase().includes('shutdown') ||
                                  c.traceNotes?.toLowerCase().includes('shutdown');
      return cycleDate >= dateRangeStart && cycleDate <= today && hasShutdownMention;
    }).length;
  }, [cycles, dateRangeStart, today]);

  const filteredInsights = useMemo(() => {
    return insights.filter(i => {
      if (selectedPatternType !== 'all' && i.type !== selectedPatternType) return false;
      if (i.timeRange !== selectedTimeRange) return false;
      return true;
    });
  }, [insights, selectedPatternType, selectedTimeRange]);

  const handleInsightAction = (id: string, action: 'accept' | 'reject' | 'pin') => {
    const statusMap = { accept: 'accepted', reject: 'rejected', pin: 'pinned' } as const;
    updateInsightStatus(id, statusMap[action]);
  };

  const SeasonIcon = currentSeason.icon;

  return (
    <div className="container mx-auto p-4 max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-seasonal-title">
            <BarChart3 className="h-6 w-6" />
            Seasonal Dashboard
          </h1>
          <p className="text-muted-foreground">Long-range patterns and seasonal insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <SeasonIcon className={`h-3 w-3 ${currentSeason.color}`} />
            {currentSeason.name}
          </Badge>
          <Badge variant="secondary">
            {format(today, 'MMM d, yyyy')}
          </Badge>
        </div>
      </div>

      <Tabs value={selectedTimeRange} onValueChange={(v) => setSelectedTimeRange(v as SeasonalTimeRange)}>
        <TabsList className="grid grid-cols-4 w-full max-w-md">
          <TabsTrigger value="week" data-testid="tab-week">Week</TabsTrigger>
          <TabsTrigger value="month" data-testid="tab-month">Month</TabsTrigger>
          <TabsTrigger value="season" data-testid="tab-season">Season</TabsTrigger>
          <TabsTrigger value="year" data-testid="tab-year">Year</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTimeRange} className="mt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  Energy Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                {energyTrend ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const TrendIcon = TREND_CONFIG[energyTrend.direction].icon;
                        return <TrendIcon className={`h-5 w-5 ${TREND_CONFIG[energyTrend.direction].color}`} />;
                      })()}
                      <span className="text-lg font-semibold">{TREND_CONFIG[energyTrend.direction].label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Avg: {energyTrend.average.toFixed(1)}/5 • {energyTrend.dataPoints} data points
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not enough data yet</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-500" />
                  Sensory Load
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sensoryTrend ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const TrendIcon = TREND_CONFIG[sensoryTrend.direction].icon;
                        return <TrendIcon className={`h-5 w-5 ${TREND_CONFIG[sensoryTrend.direction].color}`} />;
                      })()}
                      <span className="text-lg font-semibold">{TREND_CONFIG[sensoryTrend.direction].label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Avg: {sensoryTrend.average.toFixed(1)}/5 • {sensoryTrend.dataPoints} data points
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not enough data yet</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  Shutdown Clusters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <span className="text-2xl font-bold">{shutdownCount}</span>
                  <p className="text-xs text-muted-foreground">
                    shutdowns in {TIME_RANGE_CONFIG[selectedTimeRange].label.toLowerCase()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-500" />
                  Context Usage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <span className="text-2xl font-bold">{contexts.length}</span>
                  <p className="text-xs text-muted-foreground">
                    contexts configured
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {activeAnchorsToday.length > 0 && (
            <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Anchor className="h-4 w-4 text-amber-600" />
                  Active Seasonal Anchors Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {activeAnchorsToday.map(anchor => (
                    <Badge key={anchor.id} variant="secondary" className="flex items-center gap-1">
                      {anchor.name}
                      {anchor.adjustments.capacityModifier !== 0 && (
                        <span className={anchor.adjustments.capacityModifier < 0 ? 'text-red-500' : 'text-green-500'}>
                          ({anchor.adjustments.capacityModifier > 0 ? '+' : ''}{anchor.adjustments.capacityModifier})
                        </span>
                      )}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold">Seasonal Insights</h2>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedPatternType === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPatternType('all')}
                  data-testid="button-filter-all"
                >
                  All
                </Button>
                {Object.entries(PATTERN_TYPE_CONFIG).slice(0, 4).map(([type, config]) => (
                  <Button
                    key={type}
                    variant={selectedPatternType === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPatternType(type as SeasonalPatternType)}
                    data-testid={`button-filter-${type}`}
                  >
                    <config.icon className={`h-3 w-3 mr-1 ${config.color}`} />
                    {config.label}
                  </Button>
                ))}
              </div>
            </div>

            {pinnedInsights.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium flex items-center gap-1 text-muted-foreground">
                  <Pin className="h-3 w-3" />
                  Pinned Insights
                </h3>
                <div className="grid gap-3">
                  {pinnedInsights.map(insight => {
                    const config = PATTERN_TYPE_CONFIG[insight.type];
                    const trendConfig = TREND_CONFIG[insight.trend];
                    const TypeIcon = config.icon;
                    const TrendIcon = trendConfig.icon;
                    return (
                      <Card key={insight.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <TypeIcon className={`h-4 w-4 ${config.color}`} />
                                <span className="font-medium">{insight.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  <TrendIcon className={`h-3 w-3 mr-1 ${trendConfig.color}`} />
                                  {trendConfig.label}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{insight.description}</p>
                              {insight.actionSuggestion && (
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                  Suggestion: {insight.actionSuggestion}
                                </p>
                              )}
                            </div>
                            <Badge variant="secondary" className="shrink-0">
                              {insight.confidence}% confidence
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {newInsights.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium flex items-center gap-1 text-muted-foreground">
                  <Eye className="h-3 w-3" />
                  New Insights to Review
                </h3>
                <div className="grid gap-3">
                  {newInsights.map(insight => {
                    const config = PATTERN_TYPE_CONFIG[insight.type];
                    const trendConfig = TREND_CONFIG[insight.trend];
                    const TypeIcon = config.icon;
                    const TrendIcon = trendConfig.icon;
                    return (
                      <Card key={insight.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <TypeIcon className={`h-4 w-4 ${config.color}`} />
                                <span className="font-medium">{insight.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  <TrendIcon className={`h-3 w-3 mr-1 ${trendConfig.color}`} />
                                  {trendConfig.label}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{insight.description}</p>
                              {insight.actionSuggestion && (
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                  Suggestion: {insight.actionSuggestion}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={() => handleInsightAction(insight.id, 'accept')}
                                title="Accept"
                                data-testid={`button-accept-${insight.id}`}
                              >
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={() => handleInsightAction(insight.id, 'reject')}
                                title="Reject"
                                data-testid={`button-reject-${insight.id}`}
                              >
                                <XCircle className="h-4 w-4 text-red-500" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={() => handleInsightAction(insight.id, 'pin')}
                                title="Pin"
                                data-testid={`button-pin-${insight.id}`}
                              >
                                <Pin className="h-4 w-4 text-blue-500" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredInsights.length === 0 && pinnedInsights.length === 0 && newInsights.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium mb-2">No seasonal insights yet</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    As you log more cycles, body factors, and use the app over time, 
                    we'll detect patterns and generate insights for you.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <Separator />

          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Anchor className="h-5 w-5" />
              Seasonal Anchors
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {anchors.map(anchor => (
                <Card key={anchor.id} className={!anchor.isActive ? 'opacity-60' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{anchor.name}</CardTitle>
                      <Button
                        size="sm"
                        variant={anchor.isActive ? 'default' : 'outline'}
                        onClick={() => toggleAnchor(anchor.id)}
                        data-testid={`button-toggle-anchor-${anchor.id}`}
                      >
                        {anchor.isActive ? 'Active' : 'Inactive'}
                      </Button>
                    </div>
                    <CardDescription>{anchor.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {anchor.timePattern.months && (
                        <Badge variant="outline" className="text-xs">
                          Months: {anchor.timePattern.months.join(', ')}
                        </Badge>
                      )}
                      {anchor.timePattern.weekDays && (
                        <Badge variant="outline" className="text-xs">
                          Days: {anchor.timePattern.weekDays.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')}
                        </Badge>
                      )}
                      {anchor.adjustments.capacityModifier !== 0 && (
                        <Badge 
                          variant="secondary" 
                          className={anchor.adjustments.capacityModifier < 0 ? 'text-red-600' : 'text-green-600'}
                        >
                          Capacity: {anchor.adjustments.capacityModifier > 0 ? '+' : ''}{anchor.adjustments.capacityModifier}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
