import { useState, useMemo } from "react";
import { useExperiments, useAdaptiveSuggestions, useSubscription } from "@/hooks/use-data";
import { useMicroMessage } from "@/components/ui/micro-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { PaywallGate } from "@/components/PaywallGate";
import { Plus, CheckCircle2, XCircle, FlaskConical, Clock, Lightbulb, TrendingUp, X, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Experiments() {
  const { canAccess } = useSubscription();
  const { showMessage } = useMicroMessage();
  const { experiments, addExperiment, updateExperiment } = useExperiments();
  const { getExperimentSuggestions } = useAdaptiveSuggestions();
  const [isOpen, setIsOpen] = useState(false);
  const [newExp, setNewExp] = useState({ name: "", hypothesis: "", steps: "", duration: "" });
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);

  if (!canAccess('experiments')) {
    return <PaywallGate featureId="experiments"><div /></PaywallGate>;
  }

  const handleCompleteExperiment = (id: string) => {
    updateExperiment(id, { status: 'completed' });
    showMessage("experiment_complete");
  };

  // Use a key based on experiment data changes, not just length
  const experimentsKey = useMemo(() => JSON.stringify(experiments.map(e => ({ id: e.id, status: e.status, results: e.results }))), [experiments]);

  const suggestions = useMemo(() => 
    getExperimentSuggestions().filter(s => !dismissedSuggestions.includes(s.id)),
    [experimentsKey, dismissedSuggestions]
  );

  const stats = useMemo(() => {
    const active = experiments.filter(e => e.status === 'active').length;
    const completed = experiments.filter(e => e.status === 'completed').length;
    const abandoned = experiments.filter(e => e.status === 'abandoned').length;
    const successful = experiments.filter(e => 
      e.status === 'completed' && 
      (e.results?.toLowerCase().includes('success') || 
       e.results?.toLowerCase().includes('worked') ||
       e.results?.toLowerCase().includes('helped'))
    ).length;
    const successRate = completed > 0 ? Math.round((successful / completed) * 100) : 0;
    return { active, completed, abandoned, successful, successRate };
  }, [experiments]);

  const handleCreate = () => {
    if (newExp.name && newExp.hypothesis) {
      addExperiment({
        ...newExp,
        results: null,
        insights: null,
      });
      setIsOpen(false);
      setNewExp({ name: "", hypothesis: "", steps: "", duration: "" });
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
            <FlaskConical className="w-8 h-8 text-primary" />
            Experiments
          </h1>
          <p className="text-muted-foreground mt-2">Test new strategies in a controlled manner.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> New Experiment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Design New Experiment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={newExp.name} onChange={e => setNewExp({...newExp, name: e.target.value})} placeholder="e.g. Morning Protein" />
              </div>
              <div className="space-y-2">
                <Label>Hypothesis</Label>
                <Textarea value={newExp.hypothesis} onChange={e => setNewExp({...newExp, hypothesis: e.target.value})} placeholder="If I eat 30g protein before 9am, my afternoon crash will decrease." />
              </div>
              <div className="space-y-2">
                <Label>Steps</Label>
                <Textarea value={newExp.steps} onChange={e => setNewExp({...newExp, steps: e.target.value})} placeholder="1. Buy protein powder..." />
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input value={newExp.duration} onChange={e => setNewExp({...newExp, duration: e.target.value})} placeholder="e.g. 2 weeks" />
              </div>
              <Button onClick={handleCreate} className="w-full">Launch Experiment</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Summary */}
      {experiments.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
            <CardContent className="pt-4 pb-3 text-center">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.active}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card className="bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
            <CardContent className="pt-4 pb-3 text-center">
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <p className="text-2xl font-bold">{stats.successRate}%</p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </CardContent>
          </Card>
          <Card className="bg-muted/30">
            <CardContent className="pt-4 pb-3 text-center">
              <p className="text-2xl font-bold text-muted-foreground">{stats.abandoned}</p>
              <p className="text-xs text-muted-foreground">Abandoned</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Experiment Suggestions */}
      {suggestions.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Experiment Ideas
            </CardTitle>
            <CardDescription>Based on patterns in your data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.map(suggestion => (
              <div 
                key={suggestion.id}
                className="flex items-start justify-between gap-3 p-3 rounded-lg bg-background border"
              >
                <div className="flex items-start gap-3 flex-1">
                  <Lightbulb className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{suggestion.title}</p>
                    <p className="text-xs text-muted-foreground">{suggestion.description}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 opacity-50 hover:opacity-100"
                  onClick={() => setDismissedSuggestions(prev => [...prev, suggestion.id])}
                  data-testid={`button-dismiss-${suggestion.id}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {experiments.map((exp) => (
          <Card key={exp.id} className={`border-l-4 ${exp.status === 'active' ? 'border-l-amber-500' : exp.status === 'completed' ? 'border-l-green-500' : 'border-l-gray-300'}`}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-muted-foreground" />
                  {exp.name}
                </CardTitle>
                <Badge variant={exp.status === 'active' ? "default" : "secondary"} className={exp.status === 'active' ? "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200" : ""}>
                  {exp.status}
                </Badge>
              </div>
              <div className="flex items-center text-xs text-muted-foreground gap-1">
                <Clock className="w-3 h-3" />
                Started {formatDistanceToNow(new Date(exp.startDate!))} ago • Duration: {exp.duration || "Indefinite"}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="bg-secondary/30 p-3 rounded-md">
                <span className="font-semibold text-xs uppercase tracking-wider text-muted-foreground block mb-1">Hypothesis</span>
                {exp.hypothesis}
              </div>
              <div>
                <span className="font-semibold text-xs uppercase tracking-wider text-muted-foreground block mb-1">Steps</span>
                <p className="whitespace-pre-line text-muted-foreground">{exp.steps}</p>
              </div>
              {exp.results && (
                <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded-md border border-green-100 dark:border-green-900">
                  <span className="font-semibold text-xs uppercase tracking-wider text-green-700 dark:text-green-400 block mb-1">Results</span>
                  {exp.results}
                </div>
              )}
            </CardContent>
            {exp.status === 'active' && (
              <CardFooter className="pt-0 flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => updateExperiment(exp.id, { status: 'abandoned' })}>
                  <XCircle className="w-4 h-4 mr-2" /> Abandon
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                     <Button size="sm">
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Conclude
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Conclude Experiment</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Results</Label>
                        <Textarea 
                          placeholder="What happened? Was the hypothesis correct?" 
                          className="h-32"
                          onBlur={(e) => updateExperiment(exp.id, { results: e.target.value })}
                        />
                      </div>
                      <Button onClick={() => handleCompleteExperiment(exp.id)} className="w-full">
                        Save & Close
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
