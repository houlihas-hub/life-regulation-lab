import { useState } from "react";
import { useManual } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Edit2, Trash2, GripVertical, Save } from "lucide-react";
import { ManualSection } from "@shared/schema";
import { useMicroMessage } from "@/components/ui/micro-message";

export default function Manual() {
  const { showMessage } = useMicroMessage();
  const { sections, addSection, updateSection, deleteSection } = useManual();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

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
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Operating Manual</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            A living document of your personal protocols, triggers, and care needs. 
            Update this as you learn more about your system.
          </p>
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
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
                <Input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. Travel Protocol" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Content</label>
                <Textarea 
                  value={newContent} 
                  onChange={e => setNewContent(e.target.value)} 
                  placeholder="Describe the protocol..." 
                  className="h-40"
                />
              </div>
              <Button onClick={handleAddSection} className="w-full">Create Section</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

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
    </div>
  );
}

function SectionCard({ section, onUpdate, onDelete }: { 
  section: ManualSection, 
  onUpdate: (u: Partial<ManualSection>) => void, 
  onDelete: () => void 
}) {
  const [isEditing, setIsEditing] = useState(false);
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
          />
          <Textarea 
            value={editContent} 
            onChange={e => setEditContent(e.target.value)} 
            className="min-h-[150px]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave} className="gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <GripVertical className="w-5 h-5 text-muted-foreground/30 cursor-move" />
            <h3 className="text-xl font-display font-bold text-primary">{section.title}</h3>
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-4 h-4 text-muted-foreground" />
            </Button>
            {section.isCustom && (
              <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="pl-8 prose prose-slate dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
          {section.content}
        </div>
      </CardContent>
    </Card>
  );
}
