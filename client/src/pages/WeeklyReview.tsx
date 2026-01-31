import { useState } from "react";
import { useWeeklyReview, useManual, useInsights, useSubscription } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaywallGate } from "@/components/PaywallGate";
import { format, subDays } from "date-fns";
import { 
  Calendar, 
  TrendingUp, 
  Clock, 
  Zap, 
  AlertCircle,
  RotateCcw,
  Lightbulb,
  FlaskConical,
  Plus
} from "lucide-react";

export default function WeeklyReview() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('weekly_review')) {
    return <PaywallGate featureId="weekly_review"><div /></PaywallGate>;
  }
  const { getWeeklyStats } = useWeeklyReview();
  const { sections, appendToSection } = useManual();
  const { addInsight } = useInsights();
  
  const stats = getWeeklyStats();
  const [selectedSection, setSelectedSection] = useState<string>("");

  const weekStart = format(subDays(new Date(), 7), "MMM d");
  const weekEnd = format(new Date(), "MMM d, yyyy");

  const handleAddToOM = (content: string, close: () => void) => {
    if (selectedSection && content) {
      appendToSection(selectedSection, content);
      addInsight({
        content,
        source: 'weekly_review',
      });
      close();
      setSelectedSection("");
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Weekly Review</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {weekStart} — {weekEnd}
          </p>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <div className="text-3xl font-bold text-primary">{stats.cycleCount}</div>
          <p className="text-sm text-muted-foreground">Cycles This Week</p>
        </Card>
        <Card className="text-center p-4">
          <div className="text-3xl font-bold text-indigo-500">{stats.topTriggers.length}</div>
          <p className="text-sm text-muted-foreground">Unique Triggers</p>
        </Card>
        <Card className="text-center p-4">
          <div className="text-3xl font-bold text-amber-500">{stats.topStates.length}</div>
          <p className="text-sm text-muted-foreground">Unique States</p>
        </Card>
        <Card className="text-center p-4">
          <div className="text-3xl font-bold text-emerald-500">{stats.averageRecoveryTime}</div>
          <p className="text-sm text-muted-foreground">Avg Recovery</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Triggers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="w-5 h-5 text-amber-500" />
              Top Triggers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topTriggers.length > 0 ? (
              <div className="space-y-3">
                {stats.topTriggers.map(([trigger, count], idx) => (
                  <div key={trigger} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground">#{idx + 1}</span>
                      <span className="font-medium">{trigger}</span>
                    </div>
                    <Badge variant="secondary">{count}x</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No triggers recorded this week</p>
            )}
          </CardContent>
        </Card>

        {/* Top States */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="w-5 h-5 text-rose-500" />
              Top States
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topStates.length > 0 ? (
              <div className="space-y-3">
                {stats.topStates.map(([state, count], idx) => (
                  <div key={state} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground">#{idx + 1}</span>
                      <span className="font-medium">{state}</span>
                    </div>
                    <Badge variant="secondary">{count}x</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No states recorded this week</p>
            )}
          </CardContent>
        </Card>

        {/* Most Used RESET Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <RotateCcw className="w-5 h-5 text-blue-500" />
              What Helped Most
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topResets.length > 0 ? (
              <div className="space-y-3">
                {stats.topResets.map(([action, count], idx) => (
                  <div key={action} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <span className="font-medium text-sm">{action}</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">{count}x</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No RESET actions recorded this week</p>
            )}
          </CardContent>
        </Card>

        {/* Completed Experiments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FlaskConical className="w-5 h-5 text-purple-500" />
              Experiment Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.completedExperiments.length > 0 ? (
              <div className="space-y-3">
                {stats.completedExperiments.map(exp => (
                  <div key={exp.id} className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                    <div className="font-medium">{exp.name}</div>
                    {exp.results && (
                      <p className="text-sm text-muted-foreground mt-1">{exp.results}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No experiments completed this week</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weekly Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Insights This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.weeklyInsights.length > 0 ? (
            <div className="space-y-3">
              {stats.weeklyInsights.map((insight) => (
                <div key={insight.id} className="flex items-start justify-between gap-4 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-100 dark:border-amber-900">
                  <div className="flex-1">
                    <p className="text-sm">{insight.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {format(new Date(insight.date), "MMM d")}
                    </p>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="shrink-0">
                        <Plus className="w-3 h-3 mr-1" /> Add to OM
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Insight to Operating Manual</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="p-3 bg-secondary/50 rounded-lg text-sm">
                          {insight.content}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Select Section</label>
                          <Select value={selectedSection} onValueChange={setSelectedSection}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a section..." />
                            </SelectTrigger>
                            <SelectContent>
                              {sections.map(s => (
                                <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => handleAddToOM(insight.content, () => {})}
                          disabled={!selectedSection}
                        >
                          Add to Section
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No insights recorded this week. Keep logging your cycles!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
