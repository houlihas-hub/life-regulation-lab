import { useCapacityMap, useCorrelationAnalysis, useSubscription } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaywallGate } from "@/components/PaywallGate";
import { 
  Battery, 
  BatteryLow, 
  BatteryMedium, 
  BatteryFull,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Zap,
  RefreshCw,
  Lightbulb,
  AlertTriangle
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  Bar,
  ComposedChart
} from "recharts";

export default function CapacityMap() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('capacity_map')) {
    return <PaywallGate featureId="capacity_map"><div /></PaywallGate>;
  }
  const { getCapacityData } = useCapacityMap();
  const { getCorrelations } = useCorrelationAnalysis();

  const data = getCapacityData();
  const correlations = getCorrelations();

  const getStatusIcon = () => {
    switch (data.recoveryStatus) {
      case 'recovering':
        return <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" style={{ animationDuration: '3s' }} />;
      case 'rested':
        return <BatteryFull className="w-8 h-8 text-green-500" />;
      default:
        return <BatteryMedium className="w-8 h-8 text-blue-500" />;
    }
  };

  const getStatusLabel = () => {
    switch (data.recoveryStatus) {
      case 'recovering': return 'Recovering';
      case 'rested': return 'Well Rested';
      default: return 'Stable';
    }
  };

  const getStatusColor = () => {
    switch (data.recoveryStatus) {
      case 'recovering': return 'text-amber-500';
      case 'rested': return 'text-green-500';
      default: return 'text-blue-500';
    }
  };

  const getCapacityColor = (value: number) => {
    if (value >= 70) return "#22c55e";
    if (value >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getStrengthBadge = (strength: 'strong' | 'moderate' | 'weak') => {
    switch (strength) {
      case 'strong':
        return <Badge className="bg-rose-500 text-white">Strong</Badge>;
      case 'moderate':
        return <Badge className="bg-amber-500 text-white">Moderate</Badge>;
      default:
        return <Badge variant="secondary">Weak</Badge>;
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3" data-testid="text-page-title">
          <Battery className="w-8 h-8 text-primary" />
          Capacity Map
        </h1>
        <p className="text-muted-foreground mt-2">Visual overview of your regulation capacity</p>
      </div>

      {/* Main Capacity Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Current Capacity */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Current Capacity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-around">
              {/* Baseline */}
              <div className="text-center">
                <div className="text-muted-foreground text-sm mb-2">Baseline</div>
                <div className="text-4xl font-bold" data-testid="text-baseline" style={{ color: getCapacityColor(data.baseline) }}>
                  {data.baseline}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">7-day average</div>
              </div>

              {/* Arrow indicator */}
              <div className="text-muted-foreground">
                {data.current > data.baseline ? (
                  <TrendingUp className="w-8 h-8 text-green-500" />
                ) : data.current < data.baseline ? (
                  <TrendingDown className="w-8 h-8 text-red-500" />
                ) : (
                  <Minus className="w-8 h-8" />
                )}
              </div>

              {/* Current */}
              <div className="text-center">
                <div className="text-muted-foreground text-sm mb-2">Current</div>
                <div className="text-5xl font-bold" data-testid="text-current" style={{ color: getCapacityColor(data.current) }}>
                  {data.current}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">Today</div>
              </div>

              {/* Available */}
              <div className="text-center">
                <div className="text-muted-foreground text-sm mb-2">Available</div>
                <div className="text-4xl font-bold" data-testid="text-available" style={{ color: getCapacityColor(data.available) }}>
                  {data.available}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">After load</div>
              </div>
            </div>

            {/* Load Bar */}
            <div className="mt-8">
              <div className="flex justify-between text-sm mb-2">
                <span>Capacity Used</span>
                <span>{data.activeLoad}% active load</span>
              </div>
              <div className="h-4 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 via-amber-500 to-red-500 transition-all duration-500"
                  style={{ width: `${Math.min(data.activeLoad + (100 - data.current), 100)}%` }}
                  data-testid="progress-load"
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recovery Status */}
        <Card className={`border-2 ${data.recoveryStatus === 'recovering' ? 'border-amber-200 dark:border-amber-800' : data.recoveryStatus === 'rested' ? 'border-green-200 dark:border-green-800' : 'border-blue-200 dark:border-blue-800'}`}>
          <CardContent className="p-6 flex flex-col items-center justify-center h-full">
            {getStatusIcon()}
            <h3 className={`text-xl font-bold mt-4 ${getStatusColor()}`} data-testid="text-recovery-status">
              {getStatusLabel()}
            </h3>
            <p className="text-sm text-muted-foreground text-center mt-2">
              {data.recoveryStatus === 'recovering' 
                ? 'Recent shutdown detected. Take it easy.'
                : data.recoveryStatus === 'rested'
                ? 'No recent shutdowns. Good reserves.'
                : 'Normal operating mode.'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            14-Day Capacity Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.trendData}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <ReferenceLine y={data.baseline} stroke="#6366f1" strokeDasharray="5 5" label={{ value: 'Baseline', position: 'right', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="capacity" 
                  stroke="#22c55e" 
                  fill="#22c55e" 
                  fillOpacity={0.3}
                  name="Capacity %"
                />
                <Bar 
                  dataKey="shutdowns" 
                  fill="#ef4444" 
                  name="Shutdowns"
                  opacity={0.7}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Correlation Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Correlation Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          {correlations.length > 0 ? (
            <div className="space-y-4">
              {correlations.map((insight, i) => (
                <div 
                  key={i} 
                  className="flex items-start gap-4 p-4 bg-secondary/30 rounded-lg"
                  data-testid={`correlation-item-${i}`}
                >
                  <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                    {insight.type === 'sleep' && <Activity className="w-5 h-5 text-indigo-500" />}
                    {insight.type === 'sensory' && <Zap className="w-5 h-5 text-rose-500" />}
                    {insight.type === 'social' && <Activity className="w-5 h-5 text-purple-500" />}
                    {insight.type === 'hydration' && <Activity className="w-5 h-5 text-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium capitalize">{insight.type}</span>
                      {getStrengthBadge(insight.strength)}
                    </div>
                    <p className="text-sm text-muted-foreground">{insight.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p>Not enough data for correlation analysis yet.</p>
              <p className="text-sm mt-1">Keep logging body factors and cycles to see patterns.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
