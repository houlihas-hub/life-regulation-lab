import { useState, useMemo } from "react";
import { format, subDays, isAfter } from "date-fns";
import { useParams, Link } from "wouter";
import { 
  useClientProfiles, 
  usePractitionerMode,
  useProfileManual,
  useProfileCycles,
  useProfileProtocols,
  useProfileExperiments,
  useProtocolPacks,
  useRoutines,
  useContexts,
} from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  User,
  BookOpen,
  Activity,
  FileText,
  FlaskConical,
  Clock,
  TrendingUp,
  Download,
  AlertTriangle,
  Save,
  Trash2,
  Plus,
  Heart,
  Microscope,
  Volume2,
  Moon,
  Users,
  CheckCircle,
  Target,
  Sparkles,
  Package,
  Sunrise,
  Play,
  MapPin,
  Shield,
} from "lucide-react";

export default function SessionView() {
  const { profileId } = useParams<{ profileId: string }>();
  const { isPractitionerMode } = usePractitionerMode();
  const { 
    profiles, 
    getActiveProfile, 
    addSessionNote, 
    getSessionNotes, 
    updateSessionNote,
    deleteSessionNote 
  } = useClientProfiles();
  
  const profile = profiles.find(p => p.id === profileId);
  const { sections } = useProfileManual(profileId || null);
  const { cycles } = useProfileCycles(profileId || null);
  const { protocols } = useProfileProtocols(profileId || null);
  const { practitionerPacks, togglePack } = useProtocolPacks();
  const { experiments } = useProfileExperiments(profileId || null);
  const { getPractitionerRoutines, toggleActive } = useRoutines();
  const practitionerRoutines = getPractitionerRoutines();
  const { contexts, activeContext, setActiveContext, getPractitionerContexts } = useContexts();
  const practitionerContexts = getPractitionerContexts();
  const sessionNotes = profileId ? getSessionNotes(profileId) : [];
  
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const recentCycles = useMemo(() => {
    const twoWeeksAgo = subDays(new Date(), 14);
    return cycles
      .filter(c => isAfter(new Date(c.date), twoWeeksAgo))
      .slice(0, 5);
  }, [cycles]);

  const patternSummary = useMemo(() => {
    if (cycles.length === 0) return null;
    
    const triggerCounts: Record<string, number> = {};
    const stateCounts: Record<string, number> = {};
    const actionCounts: Record<string, number> = {};
    
    cycles.forEach(cycle => {
      if (cycle.trigger) {
        triggerCounts[cycle.trigger] = (triggerCounts[cycle.trigger] || 0) + 1;
      }
      if (cycle.state) {
        stateCounts[cycle.state] = (stateCounts[cycle.state] || 0) + 1;
      }
      if (cycle.whatHelped) {
        const actions = typeof cycle.whatHelped === 'string' 
          ? cycle.whatHelped.split(',').map(s => s.trim()).filter(Boolean)
          : cycle.whatHelped;
        actions.forEach((action: string) => {
          actionCounts[action] = (actionCounts[action] || 0) + 1;
        });
      }
    });

    const sortByCount = (obj: Record<string, number>) => 
      Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 3);

    return {
      topTriggers: sortByCount(triggerCounts),
      topStates: sortByCount(stateCounts),
      topActions: sortByCount(actionCounts),
      totalCycles: cycles.length,
    };
  }, [cycles]);

  const handleAddNote = () => {
    if (!newNote.trim() || !profileId) return;
    addSessionNote(profileId, newNote.trim());
    setNewNote("");
  };

  const handleSaveEdit = (noteId: string) => {
    updateSessionNote(noteId, editContent);
    setEditingNoteId(null);
    setEditContent("");
  };

  const exportSummary = () => {
    if (!profile) return;
    
    let content = `# Session Summary: ${profile.name}\n`;
    content += `Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}\n\n`;
    content += `---\n\n`;
    
    content += `## Quick Overview\n`;
    content += `- Total Cycles Logged: ${cycles.length}\n`;
    content += `- Active Experiments: ${experiments.filter(e => e.status === 'active').length}\n`;
    content += `- Protocols Available: ${protocols.length}\n\n`;
    
    if (patternSummary && patternSummary.topTriggers.length > 0) {
      content += `## Key Patterns\n\n`;
      content += `### Most Common Triggers\n`;
      patternSummary.topTriggers.forEach(([trigger, count]) => {
        content += `- ${trigger} (${count} times)\n`;
      });
      content += `\n`;
      
      if (patternSummary.topStates.length > 0) {
        content += `### Common Internal States\n`;
        patternSummary.topStates.forEach(([state, count]) => {
          content += `- ${state} (${count} times)\n`;
        });
        content += `\n`;
      }
      
      if (patternSummary.topActions.length > 0) {
        content += `### What Has Helped\n`;
        patternSummary.topActions.forEach(([action, count]) => {
          content += `- ${action} (${count} times)\n`;
        });
        content += `\n`;
      }
    }
    
    if (recentCycles.length > 0) {
      content += `## Recent Entries (Last 2 Weeks)\n\n`;
      recentCycles.forEach(cycle => {
        content += `### ${format(new Date(cycle.date), "MMM d, yyyy")}\n`;
        content += `- **Trigger:** ${cycle.trigger || "Not specified"}\n`;
        content += `- **State:** ${cycle.state || "Not specified"}\n`;
        if (cycle.whatHelped) {
          content += `- **What Helped:** ${cycle.whatHelped}\n`;
        }
        if (cycle.insights) {
          content += `- **Insights:** ${cycle.insights}\n`;
        }
        content += `\n`;
      });
    }
    
    if (sessionNotes.length > 0) {
      content += `## Session Notes\n\n`;
      sessionNotes.slice(0, 10).forEach(note => {
        content += `### ${format(new Date(note.date), "MMM d, yyyy")}\n`;
        content += `${note.content}\n\n`;
      });
    }
    
    content += `---\n`;
    content += `*This summary was generated from a local self-coaching tool. It is not a clinical assessment or diagnosis.*\n`;
    
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `session-summary-${profile.name.toLowerCase().replace(/\s+/g, "-")}-${format(new Date(), "yyyy-MM-dd")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isPractitionerMode) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="text-center py-12">
          <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Practitioner Mode Required</h2>
          <p className="text-muted-foreground mb-4">
            Enable Practitioner Mode in Settings to access session views.
          </p>
          <Link href="/settings">
            <Button data-testid="button-go-settings">Go to Settings</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 mx-auto text-amber-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
          <p className="text-muted-foreground mb-4">
            This profile may have been deleted or the link is incorrect.
          </p>
          <Link href="/profiles">
            <Button data-testid="button-back-profiles">Back to Profiles</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/profiles">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: profile.color || "#3B82F6" }}
            >
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground" data-testid="text-profile-name">
                {profile.name}
              </h1>
              <p className="text-sm text-muted-foreground">Session View</p>
            </div>
          </div>
        </div>
        <Button onClick={exportSummary} variant="outline" className="gap-2" data-testid="button-export-summary">
          <Download className="w-4 h-4" />
          Export Summary
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {patternSummary && patternSummary.totalCycles > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Key Patterns
                </CardTitle>
                <CardDescription>
                  Insights from {patternSummary.totalCycles} logged cycles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {patternSummary.topTriggers.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Common Triggers</h4>
                    <div className="flex flex-wrap gap-2">
                      {patternSummary.topTriggers.map(([trigger, count]) => (
                        <Badge key={trigger} variant="secondary">
                          {trigger} ({count})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {patternSummary.topStates.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Internal States</h4>
                    <div className="flex flex-wrap gap-2">
                      {patternSummary.topStates.map(([state, count]) => (
                        <Badge key={state} variant="outline">
                          {state} ({count})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {patternSummary.topActions.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">What Has Helped</h4>
                    <div className="flex flex-wrap gap-2">
                      {patternSummary.topActions.map(([action, count]) => (
                        <Badge key={action} className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          {action} ({count})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Activity className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No cycle data yet for this profile.</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Patterns will appear here once cycles are logged.
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Recent Entries
              </CardTitle>
              <CardDescription>Last 2 weeks of activity</CardDescription>
            </CardHeader>
            <CardContent>
              {recentCycles.length > 0 ? (
                <div className="space-y-3">
                  {recentCycles.map((cycle) => (
                    <div key={cycle.id} className="p-3 bg-secondary/50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">
                          {format(new Date(cycle.date), "MMM d, yyyy")}
                        </span>
                        {cycle.recoveryDuration && (
                          <Badge variant="outline" className="text-xs">
                            {cycle.recoveryDuration}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Trigger:</span> {cycle.trigger || "Not specified"}
                      </p>
                      {cycle.state && (
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium">State:</span> {cycle.state}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No recent entries in the last 2 weeks.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Session Notes
              </CardTitle>
              <CardDescription>
                Notes from your sessions with {profile.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note about this session..."
                  className="min-h-[80px]"
                  data-testid="input-session-note"
                />
                <Button 
                  onClick={handleAddNote} 
                  disabled={!newNote.trim()}
                  className="gap-2"
                  data-testid="button-add-note"
                >
                  <Plus className="w-4 h-4" />
                  Add Note
                </Button>
              </div>
              
              {sessionNotes.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    {sessionNotes.map((note) => (
                      <div key={note.id} className="p-3 bg-secondary/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(note.date), "MMM d, yyyy 'at' h:mm a")}
                          </span>
                          <div className="flex gap-1">
                            {editingNoteId === note.id ? (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => handleSaveEdit(note.id)}
                              >
                                <Save className="w-3 h-3" />
                              </Button>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setEditContent(note.content);
                                }}
                              >
                                Edit
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-destructive"
                              onClick={() => deleteSessionNote(note.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        {editingNoteId === note.id ? (
                          <Textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="min-h-[60px]"
                          />
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Microscope className="w-4 h-4 text-primary" />
                Pattern Overview
              </CardTitle>
              <CardDescription className="text-xs">
                Key correlations from this client's data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {patternSummary && patternSummary.totalCycles >= 3 ? (
                <>
                  {patternSummary.topTriggers.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Volume2 className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium">Top Trigger</p>
                        <p className="text-sm text-muted-foreground">
                          {patternSummary.topTriggers[0][0]} ({patternSummary.topTriggers[0][1]}x)
                        </p>
                      </div>
                    </div>
                  )}
                  {patternSummary.topStates.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Moon className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium">Common State</p>
                        <p className="text-sm text-muted-foreground">
                          {patternSummary.topStates[0][0]} ({patternSummary.topStates[0][1]}x)
                        </p>
                      </div>
                    </div>
                  )}
                  {patternSummary.topActions.length > 0 && (
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium">Best Action</p>
                        <p className="text-sm text-muted-foreground">
                          {patternSummary.topActions[0][0]} ({patternSummary.topActions[0][1]}x)
                        </p>
                      </div>
                    </div>
                  )}
                  <Separator />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {patternSummary.totalCycles} cycles analyzed
                    </span>
                    <Badge variant="secondary" className="text-xs gap-1">
                      {patternSummary.topTriggers.length + patternSummary.topStates.length >= 3 ? (
                        <>
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          Strong data
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 text-purple-500" />
                          Emerging
                        </>
                      )}
                    </Badge>
                  </div>
                </>
              ) : (
                <div className="text-center py-3">
                  <Microscope className="w-8 h-8 mx-auto text-muted-foreground/30 mb-2" />
                  <p className="text-xs text-muted-foreground">
                    Need 3+ cycles for pattern analysis
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="w-4 h-4 text-primary" />
                Operating Manual
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {sections.slice(0, 4).map((section) => (
                <div key={section.id} className="p-2 bg-secondary/30 rounded">
                  <h4 className="text-sm font-medium">{section.title}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {section.content || "No content yet"}
                  </p>
                </div>
              ))}
              {sections.length > 4 && (
                <p className="text-xs text-muted-foreground text-center">
                  +{sections.length - 4} more sections
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <FlaskConical className="w-4 h-4 text-primary" />
                Experiments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {experiments.length > 0 ? (
                <div className="space-y-2">
                  {experiments.filter(e => e.status === 'active').slice(0, 3).map((exp) => (
                    <div key={exp.id} className="p-2 bg-secondary/30 rounded">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium line-clamp-1">{exp.hypothesis}</h4>
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground text-center">
                    {experiments.filter(e => e.status === 'active').length} active, 
                    {experiments.filter(e => e.status === 'completed').length} completed
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No experiments yet
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Heart className="w-4 h-4 text-primary" />
                Protocols
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 bg-secondary/30 rounded">
                  <div className="text-lg font-semibold">
                    {protocols.filter(p => p.category === 'reset').length}
                  </div>
                  <div className="text-xs text-muted-foreground">RESET</div>
                </div>
                <div className="p-2 bg-secondary/30 rounded">
                  <div className="text-lg font-semibold">
                    {protocols.filter(p => p.category === 'grounding').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Grounding</div>
                </div>
                <div className="p-2 bg-secondary/30 rounded">
                  <div className="text-lg font-semibold">
                    {protocols.filter(p => p.category === 'sensory').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Sensory</div>
                </div>
                <div className="p-2 bg-secondary/30 rounded">
                  <div className="text-lg font-semibold">
                    {protocols.filter(p => p.category === 'rule').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Rules</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Practitioner Packs */}
          {practitionerPacks.length > 0 && (
            <Card className="border-teal-200 dark:border-teal-800">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Package className="w-4 h-4 text-teal-600" />
                  Practitioner Packs
                </CardTitle>
                <CardDescription className="text-xs">
                  Professional assessment and intervention tools
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {practitionerPacks.map(pack => (
                  <div 
                    key={pack.id} 
                    className={`p-2 rounded flex items-center justify-between ${
                      pack.isEnabled ? 'bg-teal-50 dark:bg-teal-950/30' : 'bg-secondary/30'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">{pack.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {pack.protocols.length} protocols
                      </p>
                    </div>
                    <Badge 
                      variant={pack.isEnabled ? "default" : "secondary"}
                      className={`text-xs cursor-pointer ${pack.isEnabled ? 'bg-teal-600' : ''}`}
                      onClick={() => togglePack(pack.id)}
                    >
                      {pack.isEnabled ? 'Active' : 'Enable'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Practitioner Routines */}
          {practitionerRoutines.length > 0 && (
            <Card className="border-amber-200 dark:border-amber-800">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sunrise className="w-4 h-4 text-amber-600" />
                  Practitioner Routines
                </CardTitle>
                <CardDescription className="text-xs">
                  Session structure and client routines
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {practitionerRoutines.map(routine => (
                  <div 
                    key={routine.id} 
                    className={`p-2 rounded flex items-center justify-between ${
                      routine.isActive ? 'bg-amber-50 dark:bg-amber-950/30' : 'bg-secondary/30'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">{routine.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {routine.steps.length} steps · {routine.estimatedDuration || '?'}min
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Link href="/rhythm">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                          <Play className="w-3 h-3" />
                        </Button>
                      </Link>
                      <Badge 
                        variant={routine.isActive ? "default" : "secondary"}
                        className={`text-xs cursor-pointer ${routine.isActive ? 'bg-amber-600' : ''}`}
                        onClick={() => toggleActive(routine.id)}
                      >
                        {routine.isActive ? 'Active' : 'Enable'}
                      </Badge>
                    </div>
                  </div>
                ))}
                <Link href="/routines" className="block">
                  <Button variant="ghost" size="sm" className="w-full mt-1 text-xs">
                    Manage Routines
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Context Overview Panel */}
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="w-4 h-4 text-purple-600" />
                Context Overview
              </CardTitle>
              <CardDescription className="text-xs">
                Client's current environment and risks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeContext ? (
                <>
                  <div className={`p-2 rounded flex items-center gap-2 bg-purple-50 dark:bg-purple-950/30`}>
                    <MapPin className="w-4 h-4 text-purple-600" />
                    <div className="flex-1">
                      <span className="text-sm font-medium">{activeContext.name}</span>
                      <p className="text-xs text-muted-foreground">{activeContext.description}</p>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        activeContext.riskLevel === 'critical' ? 'text-red-600 border-red-300' :
                        activeContext.riskLevel === 'high' ? 'text-orange-600 border-orange-300' :
                        activeContext.riskLevel === 'moderate' ? 'text-amber-600 border-amber-300' :
                        'text-green-600 border-green-300'
                      }`}
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      {activeContext.riskLevel}
                    </Badge>
                  </div>
                  
                  {activeContext.riskFactors.length > 0 && (activeContext.overlay?.showRiskFactors !== false) && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Risk Factors</p>
                      <div className="flex flex-wrap gap-1">
                        {activeContext.riskFactors.slice(0, 4).map((factor, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeContext.overlay?.sensoryWarnings?.length > 0 && (activeContext.overlay?.showSensoryWarnings !== false) && (
                    <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/30">
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">Sensory Alerts</p>
                      <ul className="text-xs text-amber-600 dark:text-amber-400 space-y-0.5">
                        {activeContext.overlay.sensoryWarnings.map((warning, i) => (
                          <li key={i}>• {warning}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-2 text-muted-foreground">
                  <p className="text-xs">No context selected</p>
                  <p className="text-xs mt-1">Select a context to see environment-specific risks</p>
                </div>
              )}

              <div className="pt-2 border-t space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Quick Switch</p>
                <div className="flex flex-wrap gap-1">
                  {contexts.slice(0, 4).map(ctx => (
                    <Badge
                      key={ctx.id}
                      variant={activeContext?.id === ctx.id ? "default" : "outline"}
                      className="text-xs cursor-pointer"
                      onClick={() => setActiveContext(ctx.id)}
                      data-testid={`badge-context-switch-${ctx.id}`}
                    >
                      {ctx.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <Link href="/context" className="block">
                <Button variant="ghost" size="sm" className="w-full mt-1 text-xs">
                  Context Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-muted bg-muted/30">
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">
                This is a self-coaching tool for awareness and collaboration. 
                Not for diagnosis or clinical treatment.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
