import { useState } from "react";
import { useManual } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  GripVertical, 
  Save, 
  Lightbulb,
  HelpCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Heart,
  Brain
} from "lucide-react";
import { ManualSection } from "@shared/schema";
import { useMicroMessage } from "@/components/ui/micro-message";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const PSYCHOEDUCATION = {
  intro: {
    title: "What Is This?",
    content: `This is a personal reference — a place to capture what you've learned about yourself over time. Think of it like a gentle guide for future-you.

It helps you remember what works when you're too tired or overwhelmed to figure it out again. It's especially useful for brains that may have inconsistent access to memory or self-knowledge.

This is a living document. It grows and changes as you learn more about your own patterns, needs, and what helps.`
  },
  howToUse: {
    title: "How to Use This",
    content: `• Read through when you're struggling to remember what helps
• Update sections whenever you discover something new about yourself
• Share relevant sections with people who support you
• Review when you have energy, to see what's still accurate
• Use it as a starting point for conversations about your needs`
  },
  tips: {
    title: "Gentle Reminders for Writing",
    content: `• Write in simple, direct language — future-you might be overwhelmed when reading this
• Be specific: "Call Sarah" is better than "reach out to someone"
• Include both what helps AND what makes things harder
• You don't need to write everything at once — add as you learn
• It's okay if sections contradict each other — you contain multitudes`
  },
  permission: {
    title: "You Have Permission",
    content: `Sometimes we need explicit permission to take care of ourselves. Here's yours:

• You're allowed to take breaks before you're exhausted
• You're allowed to say no, even without a "good" reason
• You're allowed to change your mind about what works
• You're allowed to need more support some days than others
• You're allowed to do things differently than other people
• You're allowed to prioritize your wellbeing

This isn't selfishness. It's sustainability.`
  },
  whyItMatters: {
    title: "Why Self-Knowledge Matters",
    content: `Many neurodivergent people spend years trying to fit into systems that weren't designed for them. This can lead to:

• Not knowing what you actually need (vs. what you "should" need)
• Difficulty recognizing early warning signs
• Pushing through when rest is needed
• Feeling like you're always playing catch-up

Building self-knowledge is an act of self-respect. It says: "My experience is valid, and understanding it matters."

This guide is a container for that knowledge — imperfect, evolving, and yours.`
  },
  examples: {
    title: "Example Sections You Might Add",
    items: [
      "Morning Startup Sequence",
      "What I Need When Overwhelmed",
      "Signs I'm Heading Toward Rest",
      "People Who Help (and How)",
      "Sensory Needs at Work",
      "Travel Needs",
      "Social Energy Awareness",
      "What to Share With Support People",
      "Good Days vs. Hard Days",
      "What Recharges Me",
      "Things That Drain Me Faster Than Expected",
      "How I Know I Need a Break"
    ]
  }
};

export default function Manual() {
  const { showMessage } = useMicroMessage();
  const { sections, addSection, updateSection, deleteSection } = useManual();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  const handleUpdateSection = (id: string, updates: Partial<ManualSection>) => {
    updateSection(id, updates);
    showMessage("manual_save");
  };

  const handleAddSection = () => {
    if (newTitle && newContent) {
      addSection(newTitle, newContent);
      setIsAdding(false);
      setNewTitle("");
      setNewContent("");
      showMessage("manual_save");
    }
  };


  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Understanding Myself</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            A gentle guide to what works for you. Add to it as you learn. 
            There's no rush.
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowGuide(!showGuide)}
            className="gap-2"
            data-testid="button-toggle-guide"
          >
            <HelpCircle className="w-4 h-4" />
            {showGuide ? "Hide Guide" : "How to Use"}
          </Button>
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20" data-testid="button-add-section">
                <Plus className="w-4 h-4 mr-2" /> Add Section
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Protocol Section</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Section Title</label>
                  <Input 
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)} 
                    placeholder="e.g. Travel Protocol" 
                    data-testid="input-section-title"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content</label>
                  <Textarea 
                    value={newContent} 
                    onChange={e => setNewContent(e.target.value)} 
                    placeholder="Describe the protocol... Use simple, direct language that future-you can understand when overwhelmed." 
                    className="h-40"
                    data-testid="input-section-content"
                  />
                </div>
                
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground flex items-center gap-2">
                    <Lightbulb className="w-3 h-3" />
                    Tip: Be specific. "Call Sarah" is better than "reach out to someone."
                  </p>
                </div>
                
                <Button onClick={handleAddSection} className="w-full" data-testid="button-create-section">Create Section</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {showGuide && (
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h3 className="font-medium text-foreground mb-2">{PSYCHOEDUCATION.intro.title}</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                  {PSYCHOEDUCATION.intro.content}
                </p>
              </div>
            </div>
            
            <Separator />
            
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  {PSYCHOEDUCATION.howToUse.title}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {PSYCHOEDUCATION.howToUse.content}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-primary" />
                  {PSYCHOEDUCATION.tips.title}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {PSYCHOEDUCATION.tips.content}
                </p>
              </div>
            </div>
            
            <Separator />
            
            <div className="grid gap-6 md:grid-cols-2">
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-primary" />
                  {PSYCHOEDUCATION.permission.title}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {PSYCHOEDUCATION.permission.content}
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-primary" />
                  {PSYCHOEDUCATION.whyItMatters.title}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {PSYCHOEDUCATION.whyItMatters.content}
                </p>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h4 className="font-medium text-foreground mb-3">
                {PSYCHOEDUCATION.examples.title}
              </h4>
              <div className="flex flex-wrap gap-2">
                {PSYCHOEDUCATION.examples.items.map((example, i) => (
                  <Badge key={i} variant="secondary" className="font-normal">
                    {example}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6">
        {sections.map((section) => (
          <SectionCard 
            key={section.id} 
            section={section} 
            onUpdate={(updates) => handleUpdateSection(section.id, updates)}
            onDelete={() => deleteSection(section.id)}
          />
        ))}
      </div>

      {sections.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium text-foreground mb-2">Your manual is empty</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
              Start by adding a section about something you've learned about yourself. 
              It could be as simple as "What helps when I'm overwhelmed."
            </p>
            <Button onClick={() => setIsAdding(true)} className="gap-2" data-testid="button-add-first-section">
              <Plus className="w-4 h-4" />
              Add Your First Section
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function SectionCard({ section, onUpdate, onDelete }: { 
  section: ManualSection, 
  onUpdate: (u: Partial<ManualSection>) => void, 
  onDelete: () => void 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [editTitle, setEditTitle] = useState(section.title);
  const [editContent, setEditContent] = useState(section.content);

  const handleSave = () => {
    onUpdate({ title: editTitle, content: editContent });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <Card className="border-primary/50 shadow-md">
        <CardContent className="p-6 space-y-4">
          <Input 
            value={editTitle} 
            onChange={e => setEditTitle(e.target.value)} 
            className="font-display font-bold text-lg"
            data-testid={`input-edit-title-${section.id}`}
          />
          <Textarea 
            value={editContent} 
            onChange={e => setEditContent(e.target.value)} 
            className="min-h-[150px]"
            data-testid={`input-edit-content-${section.id}`}
          />
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <Lightbulb className="w-3 h-3" />
              Write as if you're leaving instructions for a tired version of yourself.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditing(false)} data-testid={`button-cancel-edit-${section.id}`}>Cancel</Button>
            <Button onClick={handleSave} className="gap-2" data-testid={`button-save-section-${section.id}`}>
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card className="group hover:shadow-md transition-shadow duration-200">
        <CardContent className="p-6">
          <CollapsibleTrigger className="w-full" data-testid={`button-toggle-section-${section.id}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <GripVertical className="w-5 h-5 text-muted-foreground/30 cursor-move" />
                <h3 className="text-xl font-display font-bold text-primary text-left" data-testid={`text-section-title-${section.id}`}>{section.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <div 
                  className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} data-testid={`button-edit-section-${section.id}`}>
                    <Edit2 className="w-4 h-4 text-muted-foreground" />
                  </Button>
                  {section.isCustom && (
                    <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive" data-testid={`button-delete-section-${section.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="pl-8 prose prose-slate dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {section.content}
            </div>
            {!section.isCustom && (
              <div className="pl-8 mt-4">
                <Badge variant="secondary" className="text-xs">Default Section</Badge>
              </div>
            )}
          </CollapsibleContent>
        </CardContent>
      </Card>
    </Collapsible>
  );
}
