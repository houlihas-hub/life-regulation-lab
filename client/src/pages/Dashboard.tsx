import { useCycles, useExperiments, useManual } from "@/hooks/use-data";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, BookOpen, Activity, ArrowRight, FlaskConical, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { cycles } = useCycles();
  const { experiments } = useExperiments();
  const { sections } = useManual();

  const lastCycle = cycles.length > 0 ? cycles[0] : null;
  const activeExperiments = experiments.filter(e => e.status === 'active');

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Lab Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back. How are your systems running today?</p>
        </div>
        <div className="flex gap-3">
          <Link href="/manual">
            <Button variant="outline" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Manual
            </Button>
          </Link>
          <Link href="/cycle/new">
            <Button className="gap-2 shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4" />
              New Cycle Log
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Quick Actions / Stats */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-2 bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Activity className="w-5 h-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lastCycle ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{lastCycle.trigger || "Untitled Cycle"}</h3>
                    <p className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(lastCycle.date))} ago • {lastCycle.state}
                    </p>
                  </div>
                  <Link href="/history">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
                      View All <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
                <div className="bg-background/60 p-4 rounded-lg border border-border/50 text-sm">
                  <span className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">What Helped:</span>
                  <p className="mt-1">{lastCycle.whatHelped || "No data recorded."}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No cycles recorded yet.</p>
                <Link href="/cycle/new">
                  <Button variant="link" className="mt-2 text-primary">Start your first log</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              Operating Manual
            </CardTitle>
            <CardDescription>{sections.length} protocols defined</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {sections.slice(0, 3).map(section => (
                <div key={section.id} className="flex items-center justify-between text-sm p-2 bg-secondary/50 rounded-md">
                  <span>{section.title}</span>
                </div>
              ))}
            </div>
            <Link href="/manual">
              <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-foreground">
                Read Full Manual
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Experiments */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-amber-500" />
              Active Experiments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeExperiments.length > 0 ? (
              <div className="space-y-3">
                {activeExperiments.map(exp => (
                  <div key={exp.id} className="p-3 border border-border rounded-lg bg-card hover:border-primary/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-medium text-sm">{exp.name}</h4>
                      <span className="text-[10px] uppercase font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">Active</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{exp.hypothesis}</p>
                  </div>
                ))}
                <Link href="/experiments">
                  <Button variant="ghost" className="w-full mt-2">Manage Experiments</Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground text-sm">
                No active experiments.
                <br/>
                <Link href="/experiments">
                  <Button variant="link" size="sm" className="mt-1">Create one</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
