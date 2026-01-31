import { useCycles, useBodyFactors, useSubscription } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaywallGate } from "@/components/PaywallGate";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";

export default function Analysis() {
  const { canAccess } = useSubscription();
  
  if (!canAccess('pattern_analysis')) {
    return <PaywallGate featureId="pattern_analysis"><div /></PaywallGate>;
  }
  const { cycles } = useCycles();
  const { entries: bodyFactors } = useBodyFactors();

  // 1. Triggers Count
  const triggerCounts = cycles.reduce((acc, cycle) => {
    const trigger = cycle.trigger || "Unknown";
    acc[trigger] = (acc[trigger] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const triggerData = Object.entries(triggerCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // 2. States Distribution
  const stateCounts = cycles.reduce((acc, cycle) => {
    const state = cycle.state || "Unknown";
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stateData = Object.entries(stateCounts)
    .map(([name, value]) => ({ name, value }));

  // 3. Cycles per Day (last 14 days)
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = startOfDay(subDays(new Date(), 13 - i));
    const count = cycles.filter(c => 
      startOfDay(new Date(c.date)).getTime() === date.getTime()
    ).length;
    return {
      date: format(date, "MMM d"),
      count,
    };
  });

  // 4. Recovery Time Trends
  const recoveryData = cycles
    .filter(c => c.recoveryDuration)
    .slice(0, 10)
    .map(c => {
      const duration = c.recoveryDuration || '';
      const hours = duration.match(/(\d+)\s*h/i);
      const mins = duration.match(/(\d+)\s*m/i);
      let total = 0;
      if (hours) total += parseInt(hours[1]) * 60;
      if (mins) total += parseInt(mins[1]);
      return {
        date: format(new Date(c.date), "MMM d"),
        minutes: total || 30, // default to 30 if unparseable
      };
    })
    .reverse();

  // 5. Body Factor Correlations (if data exists)
  const bodyFactorTrends = bodyFactors.slice(0, 7).map(bf => ({
    date: format(new Date(bf.date), "MMM d"),
    sleep: bf.sleep,
    food: bf.food,
    hydration: bf.hydration,
    sensory: bf.sensoryLoad,
    social: bf.socialLoad,
  })).reverse();

  // 6. What Helped Most
  const resetCounts = cycles.reduce((acc, cycle) => {
    const action = cycle.whatHelped;
    if (action) {
      acc[action] = (acc[action] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const topResets = Object.entries(resetCounts)
    .map(([name, value]) => ({ name: name.slice(0, 30), value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
  const BODY_COLORS = {
    sleep: '#818cf8',
    food: '#f59e0b',
    hydration: '#3b82f6',
    sensory: '#f43f5e',
    social: '#a855f7',
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Pattern Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Visualizing your regulation data to find patterns and trends.
        </p>
      </div>

      {/* Stats Summary */}
      <Card className="bg-gradient-to-r from-primary/5 to-transparent border-primary/10">
        <CardContent className="p-6 flex flex-wrap justify-around gap-6 text-center">
          <div>
            <p className="text-4xl font-bold text-primary">{cycles.length}</p>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Total Cycles</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-indigo-500">
              {Object.keys(triggerCounts).length}
            </p>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Unique Triggers</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-emerald-500">
              {Object.keys(stateCounts).length}
            </p>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Unique States</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-amber-500">
              {bodyFactors.length}
            </p>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Days Tracked</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Cycles Over Time */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Shutdown Frequency (Last 14 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last14Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tick={{fontSize: 11}} />
                <YAxis stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="hsl(var(--primary))" 
                  fill="hsl(var(--primary)/0.2)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Triggers */}
        <Card>
          <CardHeader>
            <CardTitle>Top Triggers</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {triggerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={triggerData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis type="category" dataKey="name" width={120} stroke="hsl(var(--muted-foreground))" tick={{fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Not enough data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* State Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Internal States</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {stateData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stateData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {stateData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Not enough data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recovery Time Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Recovery Time Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {recoveryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={recoveryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tick={{fontSize: 11}} />
                  <YAxis stroke="hsl(var(--muted-foreground))" label={{ value: 'minutes', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(value: number) => [`${value} min`, 'Recovery']}
                  />
                  <Line type="monotone" dataKey="minutes" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Not enough data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* What Helped Most */}
        <Card>
          <CardHeader>
            <CardTitle>Most Effective RESET Actions</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {topResets.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topResets} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis type="category" dataKey="name" width={120} stroke="hsl(var(--muted-foreground))" tick={{fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Not enough data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Body Factor Trends */}
        {bodyFactorTrends.length > 0 && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Body Factor Trends (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bodyFactorTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tick={{fontSize: 11}} />
                  <YAxis domain={[1, 5]} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Line type="monotone" dataKey="sleep" name="Sleep" stroke={BODY_COLORS.sleep} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="food" name="Food" stroke={BODY_COLORS.food} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="hydration" name="Hydration" stroke={BODY_COLORS.hydration} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="sensory" name="Sensory Load" stroke={BODY_COLORS.sensory} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="social" name="Social Load" stroke={BODY_COLORS.social} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-4 justify-center mt-4 text-xs">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor: BODY_COLORS.sleep}} /> Sleep</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor: BODY_COLORS.food}} /> Food</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor: BODY_COLORS.hydration}} /> Hydration</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor: BODY_COLORS.sensory}} /> Sensory</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor: BODY_COLORS.social}} /> Social</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
