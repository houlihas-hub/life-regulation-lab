import { useState } from "react";
import { useInsights, useCycles, useExperiments, useManual } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { 
  Lightbulb, 
  Activity, 
  FlaskConical, 
  Calendar,
  Plus,
  Check,
  Inbox,
  X,
  Pin,
  PinOff,
  Trash2,
  BookOpen,
  ArrowRight,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface InsightAction {
  insightId: string;
  action: 'accepted' | 'rejected' | 'pinned';
  timestamp: string;
  sectionId?: string;
}

export default function InsightInbox() {
  const { insights, addInsight, isSourceProcessed } = useInsights();
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { sections, appendToSection } = useManual();
  
  const [insightActions, setInsightActions] = useLocalStorage<InsightAction[]>('life-lab-insight-actions', []);
  const [pinnedInsights, setPinnedInsights] = useLocalStorage<string[]>('life-lab-pinned-insights', []);
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [openDialogId, setOpenDialogId] = useState<string | null>(null);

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

  const allInsights = [
    ...cycleInsights,
    ...experimentInsights,
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getInsightStatus = (insightId: string) => {
    const action = insightActions.find(a => a.insightId === insightId);
    return action?.action || null;
  };

  const isPinned = (insightId: string) => pinnedInsights.includes(insightId);

  const pendingInsights = allInsights.filter(i => {
    const status = getInsightStatus(i.id);
    return !i.addedToOM && status !== 'accepted' && status !== 'rejected';
  });
  
  const acceptedInsights = allInsights.filter(i => {
    const status = getInsightStatus(i.id);
    return i.addedToOM || status === 'accepted';
  });

  const rejectedInsights = allInsights.filter(i => getInsightStatus(i.id) === 'rejected');
  
  const pinnedInsightsList = allInsights.filter(i => isPinned(i.id));

  const handleAccept = (content: string, sourceId: string, source: 'cycle' | 'experiment', insightId: string) => {
    if (selectedSection && content) {
      appendToSection(selectedSection, content);
      addInsight({
        content,
        source,
        sourceId,
      });
      
      setInsightActions(prev => [
        ...prev.filter(a => a.insightId !== insightId),
        { insightId, action: 'accepted', timestamp: new Date().toISOString(), sectionId: selectedSection }
      ]);
      
      setOpenDialogId(null);
      setSelectedSection("");
    }
  };

  const handleReject = (insightId: string) => {
    setInsightActions(prev => [
      ...prev.filter(a => a.insightId !== insightId),
      { insightId, action: 'rejected', timestamp: new Date().toISOString() }
    ]);
  };

  const handleUnreject = (insightId: string) => {
    setInsightActions(prev => prev.filter(a => a.insightId !== insightId));
  };

  const handlePin = (insightId: string) => {
    if (isPinned(insightId)) {
      setPinnedInsights(prev => prev.filter(id => id !== insightId));
    } else {
      setPinnedInsights(prev => [...prev, insightId]);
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

  const InsightCard = ({ 
    insight, 
    showActions = true, 
    showRestore = false,
    showAccepted = false 
  }: { 
    insight: typeof allInsights[0];
    showActions?: boolean;
    showRestore?: boolean;
    showAccepted?: boolean;
  }) => {
    const pinned = isPinned(insight.id);
    
    return (
      <div 
        className={`flex items-start justify-between gap-4 p-4 rounded-lg border transition-colors ${
          pinned 
            ? 'bg-primary/5 border-primary/20' 
            : showAccepted 
              ? 'bg-green-50 dark:bg-green-950/20 border-green-100 dark:border-green-900'
              : showRestore
                ? 'bg-muted/50 border-muted-foreground/10'
                : 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900'
        }`}
        data-testid={`insight-${insight.id}`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {getSourceIcon(insight.source)}
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {getSourceLabel(insight.source)}
            </span>
            <span className="text-xs text-muted-foreground">
              {format(new Date(insight.date), "MMM d, yyyy")}
            </span>
            {pinned && (
              <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary">
                <Pin className="w-3 h-3" />
                Pinned
              </Badge>
            )}
          </div>
          <p className="text-sm" data-testid={`text-insight-${insight.id}`}>{insight.content}</p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          {showActions && (
            <>
              <Button
                size="icon"
                variant={pinned ? "secondary" : "ghost"}
                className="h-8 w-8"
                onClick={() => handlePin(insight.id)}
                title={pinned ? "Unpin" : "Pin for later"}
                data-testid={`button-pin-${insight.id}`}
              >
                {pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
              </Button>
              
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => handleReject(insight.id)}
                title="Reject insight"
                data-testid={`button-reject-${insight.id}`}
              >
                <X className="w-4 h-4" />
              </Button>
              
              <Dialog open={openDialogId === insight.id} onOpenChange={(open) => setOpenDialogId(open ? insight.id : null)}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="gap-1" data-testid={`button-accept-${insight.id}`}>
                    <Check className="w-3 h-3" /> Accept
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      Add to Operating Manual
                    </DialogTitle>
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
                        className="w-full gap-2" 
                        onClick={() => handleAccept(insight.content, insight.sourceId!, insight.source, insight.id)}
                        disabled={!selectedSection}
                        data-testid="button-confirm-accept"
                      >
                        <ArrowRight className="w-4 h-4" /> Add to Section
                      </Button>
                    </DialogClose>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
          
          {showRestore && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() => handleUnreject(insight.id)}
              data-testid={`button-restore-${insight.id}`}
            >
              <Plus className="w-3 h-3" /> Restore
            </Button>
          )}
          
          {showAccepted && (
            <Badge variant="secondary" className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 gap-1">
              <Check className="w-3 h-3" /> Added
            </Badge>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
          <Inbox className="w-8 h-8 text-primary" />
          Insight Inbox
        </h1>
        <p className="text-muted-foreground mt-2">
          Review insights from your cycles and experiments. Accept, reject, or pin them for later.
        </p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Badge variant="secondary" className="text-sm py-1 px-3 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300" data-testid="badge-pending-count">
          <Lightbulb className="w-3 h-3 mr-1" />
          {pendingInsights.length} pending
        </Badge>
        <Badge variant="secondary" className="text-sm py-1 px-3 bg-primary/10 text-primary" data-testid="badge-pinned-count">
          <Pin className="w-3 h-3 mr-1" />
          {pinnedInsightsList.length} pinned
        </Badge>
        <Badge variant="secondary" className="text-sm py-1 px-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300" data-testid="badge-accepted-count">
          <Check className="w-3 h-3 mr-1" />
          {acceptedInsights.length} accepted
        </Badge>
        <Badge variant="outline" className="text-sm py-1 px-3" data-testid="badge-rejected-count">
          <X className="w-3 h-3 mr-1" />
          {rejectedInsights.length} rejected
        </Badge>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending ({pendingInsights.length})
          </TabsTrigger>
          <TabsTrigger value="pinned" data-testid="tab-pinned">
            Pinned ({pinnedInsightsList.length})
          </TabsTrigger>
          <TabsTrigger value="accepted" data-testid="tab-accepted">
            Accepted ({acceptedInsights.length})
          </TabsTrigger>
          <TabsTrigger value="rejected" data-testid="tab-rejected">
            Rejected ({rejectedInsights.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                Pending Review
              </CardTitle>
              <CardDescription>
                Insights waiting for your decision. Accept to add to your Operating Manual, or reject to dismiss.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingInsights.length > 0 ? (
                <div className="space-y-4">
                  {pendingInsights.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p>No pending insights!</p>
                  <p className="text-sm mt-1">Check your pinned insights or keep logging cycles.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pinned" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pin className="w-5 h-5 text-primary" />
                Pinned Insights
              </CardTitle>
              <CardDescription>
                Insights you've saved to review later. Unpin or accept when ready.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pinnedInsightsList.length > 0 ? (
                <div className="space-y-4">
                  {pinnedInsightsList.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Pin className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p>No pinned insights.</p>
                  <p className="text-sm mt-1">Pin insights from the Pending tab to save them for later.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accepted" className="space-y-4">
          <Card className="border-green-100 dark:border-green-900">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                Accepted & Added to Manual
              </CardTitle>
              <CardDescription>
                Insights that have been added to your Operating Manual.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {acceptedInsights.length > 0 ? (
                <div className="space-y-3">
                  {acceptedInsights.map((insight) => (
                    <InsightCard 
                      key={insight.id} 
                      insight={insight} 
                      showActions={false}
                      showAccepted={true}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p>No accepted insights yet.</p>
                  <p className="text-sm mt-1">Accept insights from the Pending tab to add them to your Manual.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-muted-foreground">
                <X className="w-5 h-5" />
                Rejected Insights
              </CardTitle>
              <CardDescription>
                Insights you've dismissed. Restore them if you change your mind.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {rejectedInsights.length > 0 ? (
                <div className="space-y-3">
                  {rejectedInsights.map((insight) => (
                    <InsightCard 
                      key={insight.id} 
                      insight={insight} 
                      showActions={false}
                      showRestore={true}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Trash2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p>No rejected insights.</p>
                  <p className="text-sm mt-1">Insights you dismiss will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="border-primary/20">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">About the Insight Inbox</p>
            <p className="mt-1">
              Insights are collected from your CLEAR notes and completed experiments. Review them here 
              and choose which ones to add to your Operating Manual. Pin insights you want to think about 
              more before deciding.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
