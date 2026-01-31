import { useState, useMemo } from "react";
import { useCycles, useBodyFactors, useProtocols, useExperiments } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Microscope,
  TrendingUp,
  TrendingDown,
  Zap,
  Moon,
  Volume2,
  Users,
  Droplets,
  FlaskConical,
  Library,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Sparkles,
  LineChart,
  Activity,
  Target,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import {
  analyzeAdvancedPatterns,
  getAdvancedPatternAnalysis,
  AdvancedPatternAnalysis,
  MultiFactorCorrelation,
  PatternCluster,
  SensoryPattern,
  getStrengthColor,
  getStrengthLabel,
  CorrelationStrength
} from "@/lib/advanced-correlations";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend
} from "recharts";

function StrengthIndicator({ strength }: { strength: CorrelationStrength }) {
  const getIcon = () => {
    switch (strength) {
      case 'strong':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'moderate':
        return <Target className="w-4 h-4 text-blue-500" />;
      case 'weak':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'emerging':
        return <Sparkles className="w-4 h-4 text-purple-500" />;
    }
  };

  const getBgColor = () => {
    switch (strength) {
      case 'strong': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
      case 'moderate': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300';
      case 'weak': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300';
      case 'emerging': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300';
    }
  };

  return (
    <Badge variant="secondary" className={`gap-1 ${getBgColor()}`}>
      {getIcon()}
      <span className="capitalize">{strength}</span>
    </Badge>
  );
}

function CorrelationCard({ correlation }: { correlation: MultiFactorCorrelation }) {
  const getFactorIcon = (factor: string) => {
    switch (factor) {
      case 'sensoryLoad': return <Volume2 className="w-4 h-4" />;
      case 'sleep': return <Moon className="w-4 h-4" />;
      case 'socialLoad': return <Users className="w-4 h-4" />;
      case 'hydration': return <Droplets className="w-4 h-4" />;
      case 'protocol': return <Library className="w-4 h-4" />;
      case 'experiment': return <FlaskConical className="w-4 h-4" />;
      case 'time': return <Clock className="w-4 h-4" />;
      case 'routine': return <Activity className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`correlation-${correlation.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {correlation.factors.map(factor => (
              <Badge key={factor} variant="outline" className="gap-1">
                {getFactorIcon(factor)}
                <span className="capitalize">{factor.replace(/([A-Z])/g, ' $1').trim()}</span>
              </Badge>
            ))}
          </div>
          <StrengthIndicator strength={correlation.strength} />
        </div>
        
        <p className="text-sm font-medium">{correlation.description}</p>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {correlation.direction === 'positive' ? (
            <TrendingUp className="w-3 h-3 text-red-500" />
          ) : correlation.direction === 'negative' ? (
            <TrendingDown className="w-3 h-3 text-green-500" />
          ) : (
            <Activity className="w-3 h-3" />
          )}
          <span>{correlation.observedPattern}</span>
        </div>
        
        {correlation.recommendation && (
          <div className="flex items-start gap-2 p-2 bg-primary/5 rounded-md">
            <ArrowRight className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <p className="text-sm text-primary">{correlation.recommendation}</p>
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Confidence: {Math.round(correlation.confidence * 100)}%</span>
          <span>Based on {correlation.sampleSize} observations</span>
        </div>
      </CardContent>
    </Card>
  );
}

function PatternTimeline({ data }: { data: AdvancedPatternAnalysis['timelineData'] }) {
  const formattedData = data.map(d => ({
    ...d,
    date: format(new Date(d.date), 'MMM d'),
  }));

  return (
    <div className="space-y-4">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formattedData}>
            <defs>
              <linearGradient id="shutdownGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="sensoryGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11 }} 
              className="text-muted-foreground"
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="shutdownCount"
              name="Shutdowns"
              stroke="hsl(var(--destructive))"
              fill="url(#shutdownGradient)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="sensoryLoad"
              name="Sensory Load"
              stroke="hsl(var(--primary))"
              fill="url(#sensoryGradient)"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="sleep"
              name="Sleep Quality"
              stroke="hsl(var(--chart-3))"
              strokeWidth={2}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11 }} 
              className="text-muted-foreground"
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="energy"
              name="Energy"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="overwhelm"
              name="Overwhelm"
              stroke="hsl(var(--chart-4))"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="protocolsUsed"
              name="Protocols Used"
              stroke="hsl(var(--chart-5))"
              strokeWidth={2}
              dot={false}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ClusterCard({ cluster }: { cluster: PatternCluster }) {
  const getTypeStyles = () => {
    switch (cluster.type) {
      case 'spike':
        return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', icon: TrendingUp };
      case 'dip':
        return { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', icon: TrendingDown };
      case 'cluster':
        return { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', icon: Activity };
      case 'sequence':
        return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', icon: LineChart };
    }
  };
  
  const styles = getTypeStyles();
  const Icon = styles.icon;

  return (
    <div className={`p-3 rounded-lg ${styles.bg}`} data-testid={`cluster-${cluster.type}-${cluster.startDate}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${styles.text}`} />
        <span className={`font-medium ${styles.text}`}>{cluster.label}</span>
      </div>
      <p className="text-sm text-muted-foreground">{cluster.description}</p>
      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        <span>{format(new Date(cluster.startDate), 'MMM d')}</span>
        <span>-</span>
        <span>{format(new Date(cluster.endDate), 'MMM d')}</span>
        <Badge variant="outline" className="ml-auto">
          Intensity: {cluster.intensity}
        </Badge>
      </div>
    </div>
  );
}

function SensoryPatternCard({ pattern }: { pattern: SensoryPattern }) {
  return (
    <Card data-testid={`sensory-pattern-${pattern.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-medium capitalize">{pattern.trigger}</h4>
            <p className="text-sm text-muted-foreground">{pattern.sensoryContext}</p>
          </div>
          <StrengthIndicator strength={pattern.strength} />
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Activity className="w-4 h-4" />
            <span>{pattern.frequency}x observed</span>
          </div>
          {pattern.avgRecovery > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>~{pattern.avgRecovery}min recovery</span>
            </div>
          )}
        </div>
        
        <div className="flex items-start gap-2 p-2 bg-primary/5 rounded-md">
          <Volume2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-primary">{pattern.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdvancedPatternLab() {
  const { cycles } = useCycles();
  const { entries: bodyFactors } = useBodyFactors();
  const { protocols } = useProtocols();
  const { experiments } = useExperiments();
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AdvancedPatternAnalysis>(() => getAdvancedPatternAnalysis());

  const handleRefreshAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const newAnalysis = analyzeAdvancedPatterns(cycles, bodyFactors, protocols, experiments);
      setAnalysis(newAnalysis);
      setIsAnalyzing(false);
    }, 500);
  };

  const hasEnoughData = cycles.length >= 3 && bodyFactors.length >= 5;
  
  const strongCorrelations = analysis.multiFactorCorrelations.filter(c => c.strength === 'strong');
  const moderateCorrelations = analysis.multiFactorCorrelations.filter(c => c.strength === 'moderate');
  const emergingCorrelations = analysis.multiFactorCorrelations.filter(c => c.strength === 'emerging' || c.strength === 'weak');

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
            <Microscope className="w-8 h-8 text-primary" />
            Advanced Pattern Lab
          </h1>
          <p className="text-muted-foreground mt-2">
            Deep multi-factor analysis of your patterns and correlations
          </p>
        </div>
        <Button 
          onClick={handleRefreshAnalysis} 
          disabled={isAnalyzing || !hasEnoughData}
          className="gap-2"
          data-testid="button-refresh-analysis"
        >
          <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          {isAnalyzing ? 'Analyzing...' : 'Refresh Analysis'}
        </Button>
      </div>

      {!hasEnoughData && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
            <div>
              <h3 className="font-medium">More data needed</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Log at least 3 cycles and 5 days of body factors to unlock pattern analysis.
                Current: {cycles.length} cycles, {bodyFactors.length} body factor entries.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {hasEnoughData && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{analysis.multiFactorCorrelations.length}</div>
                <div className="text-sm text-muted-foreground">Correlations Found</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{strongCorrelations.length}</div>
                <div className="text-sm text-muted-foreground">Strong Patterns</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{analysis.sensoryPatterns.length}</div>
                <div className="text-sm text-muted-foreground">Sensory Patterns</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{analysis.clusters.length}</div>
                <div className="text-sm text-muted-foreground">Pattern Clusters</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="correlations" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="correlations" data-testid="tab-correlations">Correlations</TabsTrigger>
              <TabsTrigger value="timeline" data-testid="tab-timeline">Timeline</TabsTrigger>
              <TabsTrigger value="sensory" data-testid="tab-sensory">Sensory</TabsTrigger>
              <TabsTrigger value="clusters" data-testid="tab-clusters">Clusters</TabsTrigger>
            </TabsList>

            <TabsContent value="correlations" className="space-y-6">
              {strongCorrelations.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Strong Patterns
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {strongCorrelations.map(c => (
                      <CorrelationCard key={c.id} correlation={c} />
                    ))}
                  </div>
                </div>
              )}
              
              {moderateCorrelations.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-500" />
                    Moderate Patterns
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {moderateCorrelations.map(c => (
                      <CorrelationCard key={c.id} correlation={c} />
                    ))}
                  </div>
                </div>
              )}
              
              {emergingCorrelations.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    Emerging Patterns
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    These patterns are still developing. Keep logging to strengthen them.
                  </p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {emergingCorrelations.map(c => (
                      <CorrelationCard key={c.id} correlation={c} />
                    ))}
                  </div>
                </div>
              )}
              
              {analysis.multiFactorCorrelations.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Microscope className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">No correlations detected yet.</p>
                    <p className="text-sm text-muted-foreground mt-1">Keep logging to reveal patterns.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="timeline" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>30-Day Pattern Timeline</CardTitle>
                  <CardDescription>
                    Visual overview of shutdowns, sensory load, sleep, energy, and overwhelm
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {analysis.timelineData.length > 0 ? (
                    <PatternTimeline data={analysis.timelineData} />
                  ) : (
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      Click "Refresh Analysis" to generate timeline data
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sensory" className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Volume2 className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Sensory Pattern Analysis</h3>
              </div>
              
              {analysis.sensoryPatterns.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {analysis.sensoryPatterns.map(pattern => (
                    <SensoryPatternCard key={pattern.id} pattern={pattern} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Volume2 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">No sensory patterns detected yet.</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Log more cycles with triggers to reveal sensory connections.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="clusters" className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <LineChart className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Pattern Clusters & Sequences</h3>
              </div>
              
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span>Spikes: Periods of elevated activity</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span>Dips: Recovery periods</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span>Clusters: Extended patterns</span>
                </div>
              </div>
              
              {analysis.clusters.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {analysis.clusters.map((cluster, idx) => (
                    <ClusterCard key={idx} cluster={cluster} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Activity className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">No pattern clusters detected yet.</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Clusters emerge from consistent logging over time.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      <Card className="border-primary/20">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">About Pattern Analysis</p>
            <p className="mt-1">
              This tool analyzes correlations in your data to surface patterns. Patterns marked as 
              "emerging" need more data to confirm. All analysis is done locally - your data never 
              leaves your device.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
