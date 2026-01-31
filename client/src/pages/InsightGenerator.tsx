import { useState, useMemo } from "react";
import { useInsights, useCycles, useExperiments, useManual, useMonthlyReview, useWeeklyReview, useSubscription } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaywallGate } from "@/components/PaywallGate";
import { format, startOfWeek, getWeek, getYear } from "date-fns";
import { 
  Lightbulb, 
  Activity, 
  FlaskConical, 
  Calendar,
  Check,
  Inbox,
  BookOpen,
  Sparkles,
  Filter,
  FileText
} from "lucide-react";

interface CollectedInsight {
  id: string;
  content: string;
  source: 'cycle' | 'experiment' | 'weekly_review' | 'monthly_review';
  sourceId: string;
  date: Date;
  processed: boolean;
}

// Helper to get stable week ID
function getWeekId(date: Date): string {
  const year = getYear(date);
  const week = getWeek(date, { weekStartsOn: 1 });
  return `weekly-${year}-W${week.toString().padStart(2, '0')}`;
}

// Helper to get stable month ID
function getMonthId(date: Date): string {
  const year = getYear(date);
  const month = date.getMonth();
  return `monthly-${year}-${(month + 1).toString().padStart(2, '0')}`;
}

export default function InsightGenerator() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('insight_generator')) {
    return <PaywallGate featureId="insight_generator"><div /></PaywallGate>;
  }
  
  const { insights, addInsight, isSourceProcessed } = useInsights();
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { sections, appendToSection } = useManual();
  const { getWeeklyStats } = useWeeklyReview();
  const { getMonthlyStats } = useMonthlyReview();

  const now = new Date();
  const weeklyStats = getWeeklyStats();
  const monthlyStats = getMonthlyStats(now.getFullYear(), now.getMonth());
  
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [openDialogId, setOpenDialogId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'cycles' | 'experiments' | 'reviews'>('all');

  // Collect all insights from various sources
  const allInsights = useMemo(() => {
    const collected: CollectedInsight[] = [];

    // From CLEAR entries (cycles with insights)
    cycles.forEach(c => {
      if (c.insights) {
        collected.push({
          id: `cycle-${c.id}`,
          content: c.insights,
          source: 'cycle',
          sourceId: c.id,
          date: new Date(c.date),
          processed: isSourceProcessed(c.id),
        });
      }
    });

    // From completed experiments
    experiments.forEach(e => {
      if (e.status === 'completed' && e.insights) {
        collected.push({
          id: `exp-${e.id}`,
          content: e.insights,
          source: 'experiment',
          sourceId: e.id,
          date: e.startDate ? new Date(e.startDate) : new Date(),
          processed: isSourceProcessed(e.id),
        });
      }
    });

    // From weekly review - stable IDs based on week number
    const weekly = weeklyStats;
    const weekId = getWeekId(now);
    
    if (weekly.cycleCount > 0 && weekly.topTriggers.length > 0) {
      const weeklyTriggersId = `${weekId}-triggers`;
      collected.push({
        id: weeklyTriggersId,
        content: `This week's top triggers: ${weekly.topTriggers.map(t => t[0]).join(', ')}. Consider updating Early Signs or Patterns in OM.`,
        source: 'weekly_review',
        sourceId: weeklyTriggersId,
        date: startOfWeek(now, { weekStartsOn: 1 }),
        processed: isSourceProcessed(weeklyTriggersId),
      });
    }

    if (weekly.topResets.length > 0) {
      const weeklyResetsId = `${weekId}-resets`;
      collected.push({
        id: weeklyResetsId,
        content: `Most effective RESET actions this week: ${weekly.topResets.map(r => r[0]).join(', ')}. Consider adding to Shutdown Profile.`,
        source: 'weekly_review',
        sourceId: weeklyResetsId,
        date: startOfWeek(now, { weekStartsOn: 1 }),
        processed: isSourceProcessed(weeklyResetsId),
      });
    }

    // From monthly review - stable IDs based on year-month
    const monthly = monthlyStats;
    const monthId = getMonthId(now);
    
    if (monthly.cycleCount > 0 && monthly.topTriggers.length > 0) {
      const monthlyId = `${monthId}-summary`;
      collected.push({
        id: monthlyId,
        content: `Monthly pattern: ${monthly.cycleCount} shutdowns with avg recovery of ${monthly.averageRecoveryTime}. Main triggers: ${monthly.topTriggers.slice(0, 3).map(t => t[0]).join(', ')}.`,
        source: 'monthly_review',
        sourceId: monthlyId,
        date: new Date(now.getFullYear(), now.getMonth(), 1),
        processed: isSourceProcessed(monthlyId),
      });
    }

    // Sort by date, newest first
    return collected.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [cycles, experiments, weeklyStats, monthlyStats, isSourceProcessed, now]);

  // Filter insights by tab
  const filteredInsights = useMemo(() => {
    if (activeTab === 'all') return allInsights;
    if (activeTab === 'cycles') return allInsights.filter(i => i.source === 'cycle');
    if (activeTab === 'experiments') return allInsights.filter(i => i.source === 'experiment');
    if (activeTab === 'reviews') return allInsights.filter(i => i.source === 'weekly_review' || i.source === 'monthly_review');
    return allInsights;
  }, [allInsights, activeTab]);

  const pendingInsights = filteredInsights.filter(i => !i.processed);
  const processedInsights = filteredInsights.filter(i => i.processed);

  const handleRouteToOM = (insight: CollectedInsight) => {
    if (selectedSection && insight.content) {
      appendToSection(selectedSection, insight.content);
      addInsight({
        content: insight.content,
        source: insight.source,
        sourceId: insight.sourceId,
      });
      setOpenDialogId(null);
      setSelectedSection("");
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'cycle': return <Activity className="w-4 h-4 text-primary" />;
      case 'experiment': return <FlaskConical className="w-4 h-4 text-purple-500" />;
      case 'weekly_review': return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'monthly_review': return <FileText className="w-4 h-4 text-green-500" />;
      default: return <Lightbulb className="w-4 h-4 text-amber-500" />;
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case 'cycle': return 'Cycle Log';
      case 'experiment': return 'Experiment';
      case 'weekly_review': return 'Weekly Review';
      case 'monthly_review': return 'Monthly Review';
      default: return 'Unknown';
    }
  };

  // Count by source type
  const reviewInsights = allInsights.filter(i => i.source === 'weekly_review' || i.source === 'monthly_review');

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
          <Sparkles className="w-8 h-8 text-primary" />
          Insight Generator
        </h1>
        <p className="text-muted-foreground mt-2">
          Collect and route insights from all sources into your Operating Manual
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold" data-testid="text-total-insights">{allInsights.length}</div>
            <p className="text-sm text-muted-foreground">Total Insights</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold" data-testid="text-pending-count">{allInsights.filter(i => !i.processed).length}</div>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold" data-testid="text-processed-count">{allInsights.filter(i => i.processed).length}</div>
            <p className="text-sm text-muted-foreground">In Manual</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold" data-testid="text-review-count">{reviewInsights.length}</div>
            <p className="text-sm text-muted-foreground">From Reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="all" data-testid="tab-all">
            <Filter className="w-4 h-4 mr-2" />
            All
          </TabsTrigger>
          <TabsTrigger value="cycles" data-testid="tab-cycles">
            <Activity className="w-4 h-4 mr-2" />
            Cycles
          </TabsTrigger>
          <TabsTrigger value="experiments" data-testid="tab-experiments">
            <FlaskConical className="w-4 h-4 mr-2" />
            Experiments
          </TabsTrigger>
          <TabsTrigger value="reviews" data-testid="tab-reviews">
            <Calendar className="w-4 h-4 mr-2" />
            Reviews
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {/* Pending Insights */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-amber-500" />
                Pending Insights ({pendingInsights.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingInsights.length > 0 ? (
                <div className="space-y-4">
                  {pendingInsights.map((insight) => (
                    <div 
                      key={insight.id} 
                      className="flex items-start justify-between gap-4 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-100 dark:border-amber-900"
                      data-testid={`insight-pending-${insight.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getSourceIcon(insight.source)}
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            {getSourceLabel(insight.source)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(insight.date, "MMM d, yyyy")}
                          </span>
                        </div>
                        <p className="text-sm">{insight.content}</p>
                      </div>
                      <Dialog open={openDialogId === insight.id} onOpenChange={(open) => setOpenDialogId(open ? insight.id : null)}>
                        <DialogTrigger asChild>
                          <Button size="sm" className="shrink-0 gap-1" data-testid={`button-route-${insight.id}`}>
                            <BookOpen className="w-3 h-3" /> Route to OM
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Route to Operating Manual</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="p-3 bg-secondary/50 rounded-lg text-sm">
                              {insight.content}
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-medium">Select Section</label>
                              <Select value={selectedSection} onValueChange={setSelectedSection}>
                                <SelectTrigger data-testid="select-om-section">
                                  <SelectValue placeholder="Choose a section..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {sections.map(s => (
                                    <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <DialogClose asChild>
                              <Button 
                                className="w-full" 
                                onClick={() => handleRouteToOM(insight)}
                                disabled={!selectedSection}
                                data-testid="button-confirm-route"
                              >
                                <Check className="w-4 h-4 mr-2" /> Add to Section
                              </Button>
                            </DialogClose>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Lightbulb className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p>No pending insights in this category.</p>
                  <p className="text-sm mt-1">Keep logging cycles and experiments to collect more!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Processed Insights */}
          {processedInsights.length > 0 && (
            <Card className="border-green-100 dark:border-green-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Check className="w-5 h-5 text-green-500" />
                  Added to Manual ({processedInsights.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {processedInsights.slice(0, 10).map((insight) => (
                    <div 
                      key={insight.id} 
                      className="flex items-start gap-4 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg"
                      data-testid={`insight-processed-${insight.id}`}
                    >
                      <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground line-clamp-2">{insight.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {getSourceIcon(insight.source)}
                          <span className="text-xs text-muted-foreground">
                            {format(insight.date, "MMM d")} • {getSourceLabel(insight.source)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
