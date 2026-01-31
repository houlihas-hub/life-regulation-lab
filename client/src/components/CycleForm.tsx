import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useCycles, useProtocolSuggestions, useProtocols } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight, ArrowLeft, Save, Lightbulb, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = 'trace' | 'reset' | 'clear';

export function CycleForm() {
  const [_, setLocation] = useLocation();
  const { addCycle } = useCycles();
  const { getSuggestions } = useProtocolSuggestions();
  const { linkProtocolToCycle } = useProtocols();
  const [currentStep, setCurrentStep] = useState<Step>('trace');
  const [formData, setFormData] = useState({
    trigger: "",
    state: "",
    earlySigns: "",
    bodyFactors: "",
    traceNotes: "",
    stabilisingAction: "",
    whatHelped: "",
    whatDidnt: "",
    recoveryDuration: "",
    resetNotes: "",
    reEntryConditions: "",
    returnedTo: "",
    insights: "",
    tags: [] as string[]
  });
  const [tagInput, setTagInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [usedProtocols, setUsedProtocols] = useState<string[]>([]);

  // Get protocol suggestions based on current trigger/state
  const suggestions = useMemo(() => {
    return getSuggestions(formData.trigger, formData.state);
  }, [formData.trigger, formData.state, getSuggestions]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const handleUseSuggestion = (protocolId: string, content: string) => {
    // Add protocol content to what helped
    const currentHelped = formData.whatHelped;
    const newHelped = currentHelped 
      ? `${currentHelped}\n• ${content}` 
      : `• ${content}`;
    handleInputChange("whatHelped", newHelped);
    setUsedProtocols(prev => [...prev, protocolId]);
  };

  const handleSubmit = () => {
    const cycleId = addCycle(formData);
    // Link used protocols to this cycle
    usedProtocols.forEach(protocolId => {
      linkProtocolToCycle(protocolId, cycleId);
    });
    setLocation("/history");
  };

  const steps: { id: Step; label: string; description: string }[] = [
    { id: 'trace', label: 'Trace', description: 'What happened?' },
    { id: 'reset', label: 'Reset', description: 'What helped?' },
    { id: 'clear', label: 'Clear', description: 'Moving forward' },
  ];

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -z-10" />
        {steps.map((step, idx) => {
          const isActive = step.id === currentStep;
          const isCompleted = steps.findIndex(s => s.id === currentStep) > idx;

          return (
            <div key={step.id} className="flex flex-col items-center bg-background px-4">
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 font-bold mb-2",
                  isActive ? "border-primary bg-primary text-primary-foreground" : 
                  isCompleted ? "border-primary bg-background text-primary" : "border-muted-foreground/30 text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : idx + 1}
              </div>
              <span className={cn("text-sm font-semibold", isActive ? "text-primary" : "text-muted-foreground")}>{step.label}</span>
              <span className="text-xs text-muted-foreground hidden sm:block">{step.description}</span>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
            <CardContent className="p-8 space-y-8">
              {currentStep === 'trace' && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-display font-bold text-primary" data-testid="text-step-title">Trace the Trigger</h2>
                    <p className="text-muted-foreground">Identify what initiated the dysregulation.</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="trigger">Trigger Event</Label>
                      <Input 
                        id="trigger" 
                        placeholder="e.g. Loud noise, unexpected meeting" 
                        value={formData.trigger}
                        onChange={(e) => handleInputChange("trigger", e.target.value)}
                        className="bg-background/50"
                        data-testid="input-trigger"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">Internal State</Label>
                      <Input 
                        id="state" 
                        placeholder="e.g. Overwhelmed, Anxious, Shutdown" 
                        value={formData.state}
                        onChange={(e) => handleInputChange("state", e.target.value)}
                        className="bg-background/50"
                        data-testid="input-state"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="earlySigns">Early Warning Signs</Label>
                    <Input 
                      id="earlySigns" 
                      placeholder="e.g. Clenched jaw, shallow breathing" 
                      value={formData.earlySigns}
                      onChange={(e) => handleInputChange("earlySigns", e.target.value)}
                      className="bg-background/50"
                      data-testid="input-early-signs"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bodyFactors">Body Factors</Label>
                    <Textarea 
                      id="bodyFactors" 
                      placeholder="Hunger, fatigue, illness, caffeine..." 
                      value={formData.bodyFactors}
                      onChange={(e) => handleInputChange("bodyFactors", e.target.value)}
                      className="bg-background/50 resize-none h-20"
                      data-testid="textarea-body-factors"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags (Press Enter)</Label>
                    <Input 
                      id="tags" 
                      placeholder="Add tags..." 
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleAddTag}
                      className="bg-background/50"
                      data-testid="input-tags"
                    />
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="px-3 py-1 cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => removeTag(tag)} data-testid={`tag-${tag}`}>
                          {tag} ×
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 'reset' && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-display font-bold text-primary" data-testid="text-step-title">Reset & Recover</h2>
                    <p className="text-muted-foreground">Document what helped you stabilize.</p>
                  </div>

                  {/* Protocol Suggestions */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="w-4 h-4 text-amber-500" />
                          <span className="font-medium text-sm">Suggested Protocols</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setShowSuggestions(false)}
                          data-testid="button-dismiss-suggestions"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {suggestions.slice(0, 3).map(protocol => (
                          <div 
                            key={protocol.id} 
                            className="flex items-center justify-between p-2 bg-background/80 rounded"
                            data-testid={`suggestion-${protocol.id}`}
                          >
                            <div className="flex-1 min-w-0">
                              <span className="text-sm font-medium">{protocol.title}</span>
                              <p className="text-xs text-muted-foreground truncate">{protocol.content}</p>
                            </div>
                            {usedProtocols.includes(protocol.id) ? (
                              <Badge variant="secondary" className="shrink-0 ml-2">
                                <Check className="w-3 h-3 mr-1" /> Used
                              </Badge>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="shrink-0 ml-2"
                                onClick={() => handleUseSuggestion(protocol.id, protocol.content)}
                                data-testid={`button-use-${protocol.id}`}
                              >
                                Use
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="stabilisingAction">Immediate Action</Label>
                    <Input 
                      id="stabilisingAction" 
                      placeholder="What did you do immediately?" 
                      value={formData.stabilisingAction}
                      onChange={(e) => handleInputChange("stabilisingAction", e.target.value)}
                      className="bg-background/50"
                      data-testid="input-stabilising-action"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="whatHelped" className="text-green-600 dark:text-green-400">What Helped?</Label>
                      <Textarea 
                        id="whatHelped" 
                        placeholder="Tools, environment, people..." 
                        value={formData.whatHelped}
                        onChange={(e) => handleInputChange("whatHelped", e.target.value)}
                        className="bg-green-50/50 dark:bg-green-950/10 border-green-100 dark:border-green-900 resize-none h-32"
                        data-testid="textarea-what-helped"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="whatDidnt" className="text-red-600 dark:text-red-400">What Didn't Help?</Label>
                      <Textarea 
                        id="whatDidnt" 
                        placeholder="What made it worse?" 
                        value={formData.whatDidnt}
                        onChange={(e) => handleInputChange("whatDidnt", e.target.value)}
                        className="bg-red-50/50 dark:bg-red-950/10 border-red-100 dark:border-red-900 resize-none h-32"
                        data-testid="textarea-what-didnt"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recoveryDuration">Recovery Duration</Label>
                    <Input 
                      id="recoveryDuration" 
                      placeholder="e.g. 2 hours, 30 minutes" 
                      value={formData.recoveryDuration}
                      onChange={(e) => handleInputChange("recoveryDuration", e.target.value)}
                      className="bg-background/50"
                      data-testid="input-recovery-duration"
                    />
                  </div>
                </div>
              )}

              {currentStep === 'clear' && (
                <div className="space-y-6">
                   <div className="space-y-4">
                    <h2 className="text-2xl font-display font-bold text-primary" data-testid="text-step-title">Clear & Proceed</h2>
                    <p className="text-muted-foreground">Define your conditions for re-entry.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reEntryConditions">Re-Entry Conditions</Label>
                    <Input 
                      id="reEntryConditions" 
                      placeholder="I am ready when..." 
                      value={formData.reEntryConditions}
                      onChange={(e) => handleInputChange("reEntryConditions", e.target.value)}
                      className="bg-background/50"
                      data-testid="input-reentry-conditions"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="returnedTo">Returned To</Label>
                    <Input 
                      id="returnedTo" 
                      placeholder="Task, environment, or activity" 
                      value={formData.returnedTo}
                      onChange={(e) => handleInputChange("returnedTo", e.target.value)}
                      className="bg-background/50"
                      data-testid="input-returned-to"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="insights">Key Insights</Label>
                    <Textarea 
                      id="insights" 
                      placeholder="What did I learn from this cycle?" 
                      value={formData.insights}
                      onChange={(e) => handleInputChange("insights", e.target.value)}
                      className="bg-background/50 resize-none h-32 font-medium"
                      data-testid="textarea-insights"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-8">
        <Button 
          variant="outline" 
          onClick={() => {
            if (currentStep === 'reset') setCurrentStep('trace');
            if (currentStep === 'clear') setCurrentStep('reset');
          }}
          disabled={currentStep === 'trace'}
          className="w-32"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        {currentStep !== 'clear' ? (
          <Button 
            onClick={() => {
              if (currentStep === 'trace') setCurrentStep('reset');
              if (currentStep === 'reset') setCurrentStep('clear');
            }}
            className="w-32"
            data-testid="button-next"
          >
            Next <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={handleSubmit}
            className="w-32"
            data-testid="button-save"
          >
            Save Log <Save className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
