import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useManual, useCycles, useAdaptiveSuggestions, useSubscription } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaywallGate } from "@/components/PaywallGate";
import { 
  BookOpen, 
  ArrowRight, 
  Check, 
  X, 
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Zap,
  RefreshCw,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface OMSuggestion {
  id: string;
  targetSection: string;
  content: string;
  reason: string;
  confidence: 'high' | 'medium' | 'low';
  type: 'pattern' | 'trigger' | 'action' | 'sign';
}

export default function OMAutoUpdate() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('om_auto_update')) {
    return <PaywallGate featureId="om_auto_update"><div /></PaywallGate>;
  }
  
  const { sections, updateSection } = useManual();
  const { cycles } = useCycles();
  const { getOMUpdateSuggestions } = useAdaptiveSuggestions();
  
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  // Use a key based on cycle data changes, not just length
  const cyclesKey = useMemo(() => JSON.stringify(cycles.map(c => ({ id: c.id, trigger: c.trigger, whatHelped: c.whatHelped, state: c.state }))), [cycles]);

  const suggestions = useMemo((): OMSuggestion[] => {
    const rawSuggestions = getOMUpdateSuggestions();
    return rawSuggestions
      .filter(s => !dismissedIds.includes(s.id) && !acceptedIds.includes(s.id))
      .map(s => {
        const conf: 'high' | 'medium' | 'low' = s.priority === 'high' ? 'high' : s.priority === 'medium' ? 'medium' : 'low';
        const typ: 'pattern' | 'trigger' | 'action' | 'sign' = s.type === 'warning' ? 'sign' : s.type === 'action' ? 'action' : 'pattern';
        return {
          id: s.id,
          targetSection: s.targetSection || 'Patterns',
          content: s.description,
          reason: s.reason || 'Based on your recent cycles',
          confidence: conf,
          type: typ
        };
      });
  }, [cyclesKey, dismissedIds, acceptedIds]);

  const groupedSuggestions = useMemo(() => {
    const groups: Record<string, OMSuggestion[]> = {};
    suggestions.forEach(s => {
      if (!groups[s.targetSection]) groups[s.targetSection] = [];
      groups[s.targetSection].push(s);
    });
    return groups;
  }, [suggestions]);

  const handleAccept = (suggestion: OMSuggestion) => {
    const section = sections.find(s => s.title === suggestion.targetSection);
    if (section) {
      const newContent = section.content 
        ? `${section.content}\n\n• ${suggestion.content}` 
        : `• ${suggestion.content}`;
      updateSection(section.id, { content: newContent });
    }
    setAcceptedIds(prev => [...prev, suggestion.id]);
  };

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => [...prev, id]);
  };

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionName) 
        ? prev.filter(s => s !== sectionName)
        : [...prev, sectionName]
    );
  };

  const getConfidenceBadge = (confidence: string) => {
    switch (confidence) {
      case 'high': return <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">High confidence</Badge>;
      case 'medium': return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">Medium confidence</Badge>;
      default: return <Badge variant="secondary">Learning</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'trigger': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'action': return <RefreshCw className="w-4 h-4 text-green-500" />;
      case 'sign': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <TrendingUp className="w-4 h-4 text-primary" />;
    }
  };

  const hasNoCycles = cycles.length < 3;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
            <Sparkles className="w-8 h-8 text-primary" />
            OM Auto-Update Helper
          </h1>
          <p className="text-muted-foreground mt-2">
            Detected patterns from your cycles that might be worth adding to your Operating Manual
          </p>
        </div>
        <Link href="/manual">
          <Button variant="outline" className="gap-2" data-testid="button-go-manual">
            <BookOpen className="w-4 h-4" />
            View Manual
          </Button>
        </Link>
      </div>

      {hasNoCycles ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Sparkles className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">Building Your Pattern Library</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-4">
              As you log more cycles, patterns will emerge here. Keep tracking your TRACE → RESET → CLEAR 
              experiences, and we'll help you spot what's consistent.
            </p>
            <Link href="/cycle/new">
              <Button data-testid="button-log-cycle">Log Your First Cycle</Button>
            </Link>
          </CardContent>
        </Card>
      ) : suggestions.length === 0 ? (
        <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
          <CardContent className="py-12 text-center">
            <Check className="w-12 h-12 mx-auto text-green-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">All Caught Up</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              No new patterns detected that aren't already in your Operating Manual. 
              Keep logging cycles and check back later.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {suggestions.length} suggestion{suggestions.length !== 1 ? 's' : ''} found
            </p>
            {acceptedIds.length > 0 && (
              <Badge variant="secondary" className="gap-1">
                <Check className="w-3 h-3" />
                {acceptedIds.length} added
              </Badge>
            )}
          </div>

          {Object.entries(groupedSuggestions).map(([sectionName, sectionSuggestions]) => (
            <Card key={sectionName} className="overflow-hidden">
              <button
                onClick={() => toggleSection(sectionName)}
                className="w-full text-left"
                data-testid={`button-toggle-${sectionName.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <CardHeader className="pb-3 hover-elevate cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      <CardTitle className="text-lg">{sectionName}</CardTitle>
                      <Badge variant="secondary">{sectionSuggestions.length}</Badge>
                    </div>
                    {expandedSections.includes(sectionName) 
                      ? <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      : <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    }
                  </div>
                </CardHeader>
              </button>

              {expandedSections.includes(sectionName) && (
                <CardContent className="pt-0 space-y-3">
                  {sectionSuggestions.map(suggestion => (
                    <div 
                      key={suggestion.id}
                      className="p-4 rounded-lg border bg-muted/30 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          {getTypeIcon(suggestion.type)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{suggestion.content}</p>
                            <p className="text-xs text-muted-foreground mt-1">{suggestion.reason}</p>
                          </div>
                        </div>
                        {getConfidenceBadge(suggestion.confidence)}
                      </div>
                      
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="default"
                          className="gap-1"
                          onClick={() => handleAccept(suggestion)}
                          data-testid={`button-accept-${suggestion.id}`}
                        >
                          <ArrowRight className="w-3 h-3" />
                          Add to Manual
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDismiss(suggestion.id)}
                          data-testid={`button-dismiss-${suggestion.id}`}
                        >
                          <X className="w-3 h-3" />
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {acceptedIds.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">{acceptedIds.length} patterns added to your Manual</p>
                  <p className="text-sm text-muted-foreground">Your insights are building up nicely</p>
                </div>
              </div>
              <Link href="/manual">
                <Button variant="outline" className="gap-2" data-testid="button-view-updated-manual">
                  View Updates
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
