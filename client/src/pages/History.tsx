import { useState } from "react";
import { useCycles } from "@/hooks/use-data";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { cycles } = useCycles();
  const [search, setSearch] = useState("");

  const filteredCycles = cycles.filter(cycle => {
    const term = search.toLowerCase();
    return (
      cycle.trigger?.toLowerCase().includes(term) ||
      cycle.state?.toLowerCase().includes(term) ||
      cycle.tags?.some(tag => tag.toLowerCase().includes(term))
    );
  });

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Cycle History</h1>
          <p className="text-muted-foreground mt-2">Full log of all tracked regulatory events.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input 
          className="pl-10 h-12 text-lg bg-card shadow-sm"
          placeholder="Search by trigger, state, or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredCycles.length > 0 ? (
          filteredCycles.map((cycle) => (
            <Card key={cycle.id} className="hover:border-primary/50 transition-colors group cursor-pointer">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-48 shrink-0">
                    <div className="flex items-center text-sm text-muted-foreground mb-1">
                      <Calendar className="w-4 h-4 mr-2" />
                      {format(new Date(cycle.date), "PPP")}
                    </div>
                    <div className="text-xs text-muted-foreground pl-6">
                      {format(new Date(cycle.date), "p")}
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                          {cycle.trigger || "Untitled Trigger"} 
                          <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </h3>
                        <p className="text-primary font-medium text-sm mt-1">{cycle.state}</p>
                      </div>
                      <div className="flex gap-2">
                        {cycle.tags?.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs bg-secondary/50">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {(cycle.whatHelped || cycle.insights) && (
                      <div className="bg-muted/30 p-3 rounded-lg text-sm text-muted-foreground">
                         <span className="font-semibold text-foreground/80">Key Insight: </span>
                         {cycle.insights || cycle.whatHelped}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No logs found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
