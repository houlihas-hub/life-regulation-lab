import { useState } from "react";
import { useExperiments } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Plus, CheckCircle2, XCircle, FlaskConical, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Experiments() {
  const { experiments, addExperiment, updateExperiment } = useExperiments();
  const [isOpen, setIsOpen] = useState(false);
  const [newExp, setNewExp] = useState({ name: "", hypothesis: "", steps: "", duration: "" });

  const handleCreate = () => {
    if (newExp.name && newExp.hypothesis) {
      addExperiment(newExp);
      setIsOpen(false);
      setNewExp({ name: "", hypothesis: "", steps: "", duration: "" });
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Experiments</h1>
          <p className="text-muted-foreground mt-2">Test new strategies in a controlled manner.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-amber-500/20 bg-amber-600 hover:bg-amber-700 text-white">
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
                     <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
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
                      <Button onClick={() => updateExperiment(exp.id, { status: 'completed' })} className="w-full">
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
