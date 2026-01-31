import { useState } from "react";
import { useInsights, useCycles, useExperiments, useManual } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { 
  Lightbulb, 
  Activity, 
  FlaskConical, 
  Calendar,
  Plus,
  Check,
  Inbox
} from "lucide-react";

export default function InsightInbox() {
  const { insights, addInsight, isSourceProcessed } = useInsights();
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { sections, appendToSection } = useManual();
  
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [openDialogId, setOpenDialogId] = useState<string | null>(null);

  // Auto-collect insights from cycles that haven't been added yet
  const cycleInsights = cycles
    .filter(c => c.insights)
    .map(c => ({
      id: `cycle-${c.id}`,
      content: c.insights!,
      source: 'cycle' as const,
      sourceId: c.id,
      date: c.date,
      addedToOM: isSourceProcessed(c.id),
    }));

  // Auto-collect from experiments
  const experimentInsights = experiments
    .filter(e => e.status === 'completed' && e.insights)
    .map(e => ({
      id: `exp-${e.id}`,
      content: e.insights!,
      source: 'experiment' as const,
      sourceId: e.id,
      date: e.startDate!,
      addedToOM: isSourceProcessed(e.id),
    }));

  // Combine all insights
  const allInsights = [
    ...cycleInsights,
    ...experimentInsights,
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const pendingInsights = allInsights.filter(i => !i.addedToOM);
  const processedInsights = allInsights.filter(i => i.addedToOM);

  const handleAddToOM = (content: string, sourceId: string, source: 'cycle' | 'experiment') => {
    if (selectedSection && content) {
      appendToSection(selectedSection, content);
      addInsight({
        content,
        source,
        sourceId,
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
      default: return <Lightbulb className="w-4 h-4 text-amber-500" />;
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case 'cycle': return 'Cycle Log';
      case 'experiment': return 'Experiment';
      case 'weekly_review': return 'Weekly Review';
      default: return 'Unknown';
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
          <Inbox className="w-8 h-8 text-primary" />
          Insight Inbox
        </h1>
        <p className="text-muted-foreground mt-2">
          Collected insights from your cycles, experiments, and reviews. Sort them into your Operating Manual.
        </p>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <Badge variant="secondary" className="text-sm py-1 px-3" data-testid="badge-pending-count">
          {pendingInsights.length} pending
        </Badge>
        <Badge variant="outline" className="text-sm py-1 px-3" data-testid="badge-processed-count">
          {processedInsights.length} processed
        </Badge>
      </div>

      {/* Pending Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Pending Insights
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
                        {format(new Date(insight.date), "MMM d, yyyy")}
                      </span>
                    </div>
                    <p className="text-sm" data-testid={`text-insight-${insight.id}`}>{insight.content}</p>
                  </div>
                  <Dialog open={openDialogId === insight.id} onOpenChange={(open) => setOpenDialogId(open ? insight.id : null)}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="shrink-0" data-testid={`button-add-om-${insight.id}`}>
                        <Plus className="w-3 h-3 mr-1" /> Add to OM
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add to Operating Manual</DialogTitle>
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
                            onClick={() => handleAddToOM(insight.content, insight.sourceId!, insight.source)}
                            disabled={!selectedSection}
                            data-testid="button-confirm-add-om"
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
              <p>No pending insights.</p>
              <p className="text-sm mt-1">Keep logging cycles and experiments to collect insights!</p>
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
              Added to Manual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {processedInsights.slice(0, 5).map((insight) => (
                <div 
                  key={insight.id} 
                  className="flex items-start gap-4 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg"
                  data-testid={`insight-processed-${insight.id}`}
                >
                  <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-2">{insight.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(insight.date), "MMM d")} • {getSourceLabel(insight.source)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
