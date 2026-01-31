import { useState } from "react";
import { useProtocols, Protocol } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  RotateCcw, 
  Anchor, 
  Ear, 
  GitBranch, 
  Trash2,
  Edit2,
  Save
} from "lucide-react";

const CATEGORY_CONFIG = {
  reset: { label: 'RESET Actions', icon: RotateCcw, color: 'text-blue-500' },
  grounding: { label: 'Grounding Steps', icon: Anchor, color: 'text-green-500' },
  sensory: { label: 'Sensory Strategies', icon: Ear, color: 'text-purple-500' },
  rule: { label: 'If-Then Rules', icon: GitBranch, color: 'text-amber-500' },
};

export default function Protocols() {
  const { protocols, addProtocol, updateProtocol, deleteProtocol } = useProtocols();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'reset' as Protocol['category'],
    content: '',
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = () => {
    if (formData.title && formData.content) {
      if (editingId) {
        updateProtocol(editingId, formData);
        setEditingId(null);
      } else {
        addProtocol({ ...formData, linkedCycleIds: [] });
      }
      setIsOpen(false);
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({ title: '', category: 'reset', content: '', tags: [] });
    setTagInput('');
    setEditingId(null);
  };

  const handleEdit = (protocol: Protocol) => {
    setFormData({
      title: protocol.title,
      category: protocol.category,
      content: protocol.content,
      tags: protocol.tags,
    });
    setEditingId(protocol.id);
    setIsOpen(true);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Protocol Library</h1>
          <p className="text-muted-foreground mt-2">Store and organize your regulation strategies</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-protocol">
              <Plus className="w-4 h-4 mr-2" /> Add Protocol
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Protocol' : 'Create New Protocol'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={formData.title} 
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. 5-4-3-2-1 Grounding"
                  data-testid="input-protocol-title"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(v: Protocol['category']) => setFormData(prev => ({ ...prev, category: v }))}
                >
                  <SelectTrigger data-testid="select-protocol-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Content / Instructions</Label>
                <Textarea 
                  value={formData.content} 
                  onChange={e => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Describe the protocol steps..."
                  className="h-32"
                  data-testid="textarea-protocol-content"
                />
              </div>
              <div className="space-y-2">
                <Label>Tags (Press Enter)</Label>
                <Input 
                  value={tagInput} 
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Add tags..."
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map(tag => (
                    <Badge 
                      key={tag} 
                      variant="secondary" 
                      className="cursor-pointer" 
                      onClick={() => removeTag(tag)}
                    >
                      {tag} ×
                    </Badge>
                  ))}
                </div>
              </div>
              <Button onClick={handleSubmit} className="w-full" data-testid="button-save-protocol">
                <Save className="w-4 h-4 mr-2" /> {editingId ? 'Save Changes' : 'Create Protocol'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="reset">RESET</TabsTrigger>
          <TabsTrigger value="grounding">Grounding</TabsTrigger>
          <TabsTrigger value="sensory">Sensory</TabsTrigger>
          <TabsTrigger value="rule">If-Then</TabsTrigger>
        </TabsList>

        {['all', 'reset', 'grounding', 'sensory', 'rule'].map(tab => (
          <TabsContent key={tab} value={tab} className="space-y-4">
            {protocols
              .filter(p => tab === 'all' || p.category === tab)
              .map(protocol => {
                const config = CATEGORY_CONFIG[protocol.category];
                const Icon = config.icon;
                
                return (
                  <Card key={protocol.id} className="group" data-testid={`protocol-card-${protocol.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Icon className={`w-5 h-5 ${config.color}`} />
                          {protocol.title}
                        </CardTitle>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(protocol)}>
                            <Edit2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => deleteProtocol(protocol.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <Badge variant="outline" className="w-fit text-xs">
                        {config.label}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground whitespace-pre-wrap">{protocol.content}</p>
                      {protocol.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-4">
                          {protocol.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {protocol.linkedCycleIds && protocol.linkedCycleIds.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-3">
                          Linked to {protocol.linkedCycleIds.length} cycle(s)
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            {protocols.filter(p => tab === 'all' || p.category === tab).length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No protocols in this category yet.
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
