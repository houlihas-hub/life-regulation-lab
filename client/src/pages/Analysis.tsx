import { useCycles } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Cell
} from "recharts";

export default function Analysis() {
  const { cycles } = useCycles();

  // Process data for charts
  
  // 1. Triggers Count
  const triggerCounts = cycles.reduce((acc, cycle) => {
    const trigger = cycle.trigger || "Unknown";
    acc[trigger] = (acc[trigger] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const triggerData = Object.entries(triggerCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // Top 5

  // 2. States Distribution
  const stateCounts = cycles.reduce((acc, cycle) => {
    const state = cycle.state || "Unknown";
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stateData = Object.entries(stateCounts)
    .map(([name, value]) => ({ name, value }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Pattern Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Visualizing your regulation data to find patterns and trends.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Top Triggers */}
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle>Top Triggers</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {triggerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={triggerData} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis type="category" dataKey="name" width={100} stroke="hsl(var(--muted-foreground))" tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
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
        <Card className="shadow-lg border-border/50">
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
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stateData.map((entry, index) => (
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

        {/* Stats Summary */}
        <Card className="col-span-1 md:col-span-2 bg-secondary/20 border-none">
          <CardContent className="p-8 flex justify-around text-center">
            <div>
              <p className="text-4xl font-bold text-primary">{cycles.length}</p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Total Cycles Logged</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-indigo-500">
                {cycles.length > 0 ? (cycles.length / 30).toFixed(1) : 0}
              </p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Avg Cycles / Day (Last 30)</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-emerald-500">
                {stateData.length}
              </p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Unique States Identified</p>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
