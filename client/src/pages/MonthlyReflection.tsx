import { useState } from "react";
import { useMonthlyReview, useManual, useInsights, useSubscription } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { PaywallGate } from "@/components/PaywallGate";
import { format } from "date-fns";
import { 
  Calendar, 
  Activity, 
  Clock, 
  Lightbulb, 
  FlaskConical, 
  RotateCcw,
  TrendingUp,
  Zap,
  BookOpen,
  Plus,
  Check
} from "lucide-react";

export default function MonthlyReflection() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('monthly_reflection')) {
    return <PaywallGate featureId="monthly_reflection"><div /></PaywallGate>;
  }
  const { getMonthlyStats } = useMonthlyReview();
  const { sections, appendToSection } = useManual();
  const { addInsight } = useInsights();

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [openDialogContent, setOpenDialogContent] = useState<string | null>(null);

  const stats = getMonthlyStats(selectedYear, selectedMonth);
  const monthName = new Date(selectedYear, selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleSendToOM = (content: string) => {
    if (selectedSection && content) {
      appendToSection(selectedSection, content);
      addInsight({
        content,
        source: 'monthly_review',
        sourceId: `monthly-${selectedYear}-${selectedMonth}-${Date.now()}`,
      });
      setOpenDialogContent(null);
      setSelectedSection("");
    }
  };

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i.toString(),
    label: new Date(2000, i).toLocaleDateString('en-US', { month: 'long' }),
  }));

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
            <Calendar className="w-8 h-8 text-primary" />
            Monthly Reflection
          </h1>
          <p className="text-muted-foreground mt-2">Auto-generated summary for {monthName}</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-32" data-testid="select-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map(m => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-24" data-testid="select-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-4 text-center">
            <Activity className="w-6 h-6 mx-auto text-primary mb-2" />
            <div className="text-3xl font-bold" data-testid="text-shutdown-count">{stats.cycleCount}</div>
            <p className="text-sm text-muted-foreground">Shutdowns</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 mx-auto text-amber-500 mb-2" />
            <div className="text-3xl font-bold" data-testid="text-avg-recovery">{stats.averageRecoveryTime}</div>
            <p className="text-sm text-muted-foreground">Avg Recovery</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <FlaskConical className="w-6 h-6 mx-auto text-green-500 mb-2" />
            <div className="text-3xl font-bold" data-testid="text-experiment-count">{stats.completedExperiments.length}</div>
            <p className="text-sm text-muted-foreground">Experiments</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-transparent">
          <CardContent className="p-4 text-center">
            <Lightbulb className="w-6 h-6 mx-auto text-purple-500 mb-2" />
            <div className="text-3xl font-bold" data-testid="text-insight-count">{stats.monthlyInsights.length}</div>
            <p className="text-sm text-muted-foreground">Insights</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Common Triggers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-rose-500" />
              Common Triggers
            </CardTitle>
            <SendToOMButton 
              content={`Common triggers (${monthName}): ${stats.topTriggers.map(t => t[0]).join(', ')}`}
              sections={sections}
              selectedSection={selectedSection}
              setSelectedSection={setSelectedSection}
              onSend={handleSendToOM}
            />
          </CardHeader>
          <CardContent>
            {stats.topTriggers.length > 0 ? (
              <div className="space-y-3">
                {stats.topTriggers.map(([trigger, count], i) => (
                  <div key={trigger} className="flex items-center justify-between" data-testid={`trigger-item-${i}`}>
                    <span className="font-medium">{trigger}</span>
                    <Badge variant="secondary">{count}x</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No data for this month</p>
            )}
          </CardContent>
        </Card>

        {/* Most Used RESET Actions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-blue-500" />
              Top RESET Actions
            </CardTitle>
            <SendToOMButton 
              content={`Effective RESET actions (${monthName}): ${stats.topResets.map(r => r[0]).join(', ')}`}
              sections={sections}
              selectedSection={selectedSection}
              setSelectedSection={setSelectedSection}
              onSend={handleSendToOM}
            />
          </CardHeader>
          <CardContent>
            {stats.topResets.length > 0 ? (
              <div className="space-y-3">
                {stats.topResets.map(([action, count], i) => (
                  <div key={action} className="flex items-center justify-between" data-testid={`reset-item-${i}`}>
                    <span className="font-medium">{action}</span>
                    <Badge variant="secondary">{count}x</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No RESET actions logged</p>
            )}
          </CardContent>
        </Card>

        {/* Internal States */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              Internal States
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topStates.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {stats.topStates.map(([state, count], i) => (
                  <Badge key={state} variant="outline" className="text-sm py-1 px-3" data-testid={`state-item-${i}`}>
                    {state} ({count}x)
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No states recorded</p>
            )}
          </CardContent>
        </Card>

        {/* Key Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.monthlyInsights.length > 0 ? (
              <div className="space-y-3">
                {stats.monthlyInsights.slice(0, 5).map((insight, i) => (
                  <div key={insight.id} className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg" data-testid={`insight-item-${i}`}>
                    <p className="text-sm">{insight.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(insight.date), "MMM d")}
                      </span>
                      <SendToOMButton 
                        content={insight.content}
                        sections={sections}
                        selectedSection={selectedSection}
                        setSelectedSection={setSelectedSection}
                        onSend={handleSendToOM}
                        size="sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No insights recorded</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Experiment Outcomes */}
      {stats.completedExperiments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-purple-500" />
              Experiment Outcomes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.completedExperiments.map((exp, i) => (
                <div key={exp.id} className="p-4 bg-secondary/30 rounded-lg" data-testid={`experiment-item-${i}`}>
                  <h4 className="font-medium mb-2">{exp.hypothesis}</h4>
                  {exp.results && (
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Results:</strong> {exp.results}
                    </p>
                  )}
                  {exp.insights && (
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        <strong>Insights:</strong> {exp.insights}
                      </p>
                      <SendToOMButton 
                        content={exp.insights}
                        sections={sections}
                        selectedSection={selectedSection}
                        setSelectedSection={setSelectedSection}
                        onSend={handleSendToOM}
                        size="sm"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface SendToOMButtonProps {
  content: string;
  sections: { id: string; title: string }[];
  selectedSection: string;
  setSelectedSection: (s: string) => void;
  onSend: (content: string) => void;
  size?: "sm" | "default";
}

function SendToOMButton({ content, sections, selectedSection, setSelectedSection, onSend, size = "default" }: SendToOMButtonProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size={size === "sm" ? "sm" : "default"} className="gap-1" data-testid="button-send-to-om">
          <BookOpen className="w-3 h-3" />
          {size !== "sm" && "Send to OM"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to Operating Manual</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="p-3 bg-secondary/50 rounded-lg text-sm">
            {content}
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
              onClick={() => onSend(content)}
              disabled={!selectedSection}
              data-testid="button-confirm-send-om"
            >
              <Check className="w-4 h-4 mr-2" /> Add to Section
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
