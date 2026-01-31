import { useState } from "react";
import { useProtocolPacks, ProtocolPack, Protocol, PackCategory } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Plus, 
  Package, 
  ChevronDown,
  ChevronRight,
  Copy,
  Trash2,
  Edit2,
  Lock,
  Tag,
  Check,
  Power,
  User,
  Sparkles
} from "lucide-react";

const CATEGORY_LABELS: Record<Protocol['category'], string> = {
  reset: 'RESET',
  grounding: 'Grounding',
  sensory: 'Sensory',
  rule: 'If-Then Rule',
};

export default function PackManager() {
  const { 
    packs, 
    addPack, 
    updatePack, 
    deletePack, 
    togglePack, 
    clonePack,
    addProtocolToPack,
    removeProtocolFromPack,
    updateProtocolInPack
  } = useProtocolPacks();
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedPacks, setExpandedPacks] = useState<string[]>([]);
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneTargetId, setCloneTargetId] = useState<string | null>(null);
  const [cloneName, setCloneName] = useState("");
  
  // Protocol editing within a pack
  const [editingProtocol, setEditingProtocol] = useState<{ packId: string; protocol: Protocol } | null>(null);
  const [addingProtocolToPackId, setAddingProtocolToPackId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    author: '',
    version: '1.0',
    category: 'custom' as PackCategory,
    tags: [] as string[],
    protocols: [] as Protocol[],
    isEnabled: true,
  });
  
  const [protocolForm, setProtocolForm] = useState({
    title: '',
    category: 'reset' as Protocol['category'],
    content: '',
    tags: [] as string[],
  });
  
  const [tagInput, setTagInput] = useState('');
  const [protocolTagInput, setProtocolTagInput] = useState('');

  const toggleExpanded = (id: string) => {
    setExpandedPacks(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (formData.name && formData.description) {
      if (editingId) {
        updatePack(editingId, formData);
        setEditingId(null);
      } else {
        addPack({ ...formData, category: formData.category as any, license: 'free' });
      }
      setIsOpen(false);
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', author: '', version: '1.0', category: 'custom', tags: [], protocols: [], isEnabled: true });
    setTagInput('');
    setEditingId(null);
  };

  const handleEdit = (pack: ProtocolPack) => {
    if (!pack.isEditable) return;
    
    setFormData({
      name: pack.name,
      description: pack.description,
      author: pack.author,
      version: pack.version,
      category: pack.category || 'custom',
      tags: pack.tags,
      protocols: pack.protocols,
      isEnabled: pack.isEnabled,
    });
    setEditingId(pack.id);
    setIsOpen(true);
  };

  const handleClone = (id: string) => {
    const pack = packs.find(p => p.id === id);
    if (pack) {
      setCloneTargetId(id);
      setCloneName(`${pack.name} (Copy)`);
      setCloneDialogOpen(true);
    }
  };

  const confirmClone = () => {
    if (cloneTargetId && cloneName.trim()) {
      clonePack(cloneTargetId, cloneName.trim());
      setCloneDialogOpen(false);
      setCloneTargetId(null);
      setCloneName("");
    }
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

  // Protocol form handlers
  const handleProtocolSubmit = () => {
    if (!protocolForm.title || !protocolForm.content) return;
    
    if (editingProtocol) {
      updateProtocolInPack(editingProtocol.packId, editingProtocol.protocol.id, protocolForm);
      setEditingProtocol(null);
    } else if (addingProtocolToPackId) {
      addProtocolToPack(addingProtocolToPackId, { ...protocolForm, linkedCycleIds: [] });
      setAddingProtocolToPackId(null);
    }
    resetProtocolForm();
  };

  const resetProtocolForm = () => {
    setProtocolForm({ title: '', category: 'reset', content: '', tags: [] });
    setProtocolTagInput('');
  };

  const handleEditProtocol = (packId: string, protocol: Protocol) => {
    setProtocolForm({
      title: protocol.title,
      category: protocol.category,
      content: protocol.content,
      tags: protocol.tags,
    });
    setEditingProtocol({ packId, protocol });
  };

  const handleAddProtocolTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && protocolTagInput.trim()) {
      e.preventDefault();
      if (!protocolForm.tags.includes(protocolTagInput.trim())) {
        setProtocolForm(prev => ({ ...prev, tags: [...prev.tags, protocolTagInput.trim()] }));
      }
      setProtocolTagInput('');
    }
  };

  const enabledCount = packs.filter(p => p.isEnabled).length;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">Protocol Packs</h1>
          <p className="text-muted-foreground mt-2">Browse and manage bundled regulation strategies</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-pack">
              <Plus className="w-4 h-4 mr-2" /> Create Pack
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Pack' : 'Create New Pack'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pack Name</Label>
                  <Input 
                    value={formData.name} 
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Morning Routine Pack"
                    data-testid="input-pack-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Version</Label>
                  <Input 
                    value={formData.version} 
                    onChange={e => setFormData(prev => ({ ...prev, version: e.target.value }))}
                    placeholder="1.0"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Author</Label>
                <Input 
                  value={formData.author} 
                  onChange={e => setFormData(prev => ({ ...prev, author: e.target.value }))}
                  placeholder="Your name"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  value={formData.description} 
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this pack is for..."
                  className="h-20"
                  data-testid="textarea-pack-description"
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
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsOpen(false); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} data-testid="button-save-pack">
                {editingId ? 'Save Changes' : 'Create Pack'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Clone Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Pack</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label>New Pack Name</Label>
            <Input 
              value={cloneName}
              onChange={e => setCloneName(e.target.value)}
              placeholder="Enter name for the cloned pack"
              data-testid="input-clone-pack-name"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Cloning creates an editable copy you can customize.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloneDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmClone} data-testid="button-confirm-clone-pack">Clone</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Protocol Add/Edit Dialog */}
      <Dialog open={!!(editingProtocol || addingProtocolToPackId)} onOpenChange={(open) => {
        if (!open) {
          setEditingProtocol(null);
          setAddingProtocolToPackId(null);
          resetProtocolForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProtocol ? 'Edit Protocol' : 'Add Protocol'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                value={protocolForm.title}
                onChange={e => setProtocolForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Protocol title"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select 
                value={protocolForm.category}
                onValueChange={(v: Protocol['category']) => setProtocolForm(prev => ({ ...prev, category: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea 
                value={protocolForm.content}
                onChange={e => setProtocolForm(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Protocol instructions..."
                className="h-24"
              />
            </div>
            <div className="space-y-2">
              <Label>Tags (Press Enter)</Label>
              <Input 
                value={protocolTagInput}
                onChange={e => setProtocolTagInput(e.target.value)}
                onKeyDown={handleAddProtocolTag}
                placeholder="Add tags..."
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {protocolForm.tags.map(tag => (
                  <Badge 
                    key={tag} 
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => setProtocolForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setEditingProtocol(null);
              setAddingProtocolToPackId(null);
              resetProtocolForm();
            }}>Cancel</Button>
            <Button onClick={handleProtocolSubmit}>
              {editingProtocol ? 'Save' : 'Add Protocol'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status summary */}
      <Card className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/50">
              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                {enabledCount} pack{enabledCount !== 1 ? 's' : ''} enabled
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                Protocols from enabled packs appear in your Protocol Library
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pack list */}
      <div className="space-y-4">
        {packs.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No protocol packs yet.</p>
              <p className="text-sm mt-2">Create your first pack to bundle related strategies!</p>
            </CardContent>
          </Card>
        ) : (
          packs.map(pack => (
            <Card key={pack.id} className={pack.isEnabled ? '' : 'opacity-60'} data-testid={`card-pack-${pack.id}`}>
              <Collapsible open={expandedPacks.includes(pack.id)} onOpenChange={() => toggleExpanded(pack.id)}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <CollapsibleTrigger className="flex items-center gap-3 text-left hover:opacity-80">
                      {expandedPacks.includes(pack.id) ? (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      )}
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Package className="w-5 h-5 text-primary" />
                          {pack.name}
                          {pack.isBuiltIn && (
                            <Badge variant="outline" className="gap-1 text-xs">
                              <Lock className="w-3 h-3" /> Built-in
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="mt-1">{pack.description}</CardDescription>
                      </div>
                    </CollapsibleTrigger>
                    
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Power className={`w-4 h-4 ${pack.isEnabled ? 'text-green-500' : 'text-muted-foreground'}`} />
                        <Switch 
                          checked={pack.isEnabled}
                          onCheckedChange={() => togglePack(pack.id)}
                          data-testid={`switch-enable-${pack.id}`}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {pack.author}
                    </span>
                    <span>v{pack.version}</span>
                    <span>{pack.protocols.length} protocol{pack.protocols.length !== 1 ? 's' : ''}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mt-2">
                    {pack.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Tag className="w-2 h-2 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>
                
                <CollapsibleContent>
                  <CardContent className="pt-2 border-t">
                    <div className="space-y-2">
                      {pack.protocols.map(protocol => (
                        <div 
                          key={protocol.id} 
                          className="p-3 rounded-lg bg-muted/50 flex items-start justify-between gap-3"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{protocol.title}</span>
                              <Badge variant="outline" className="text-xs">
                                {CATEGORY_LABELS[protocol.category]}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{protocol.content}</p>
                          </div>
                          {pack.isEditable && (
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEditProtocol(pack.id, protocol)}
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => removeProtocolFromPack(pack.id, protocol.id)}
                              >
                                <Trash2 className="w-3 h-3 text-destructive" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {pack.isEditable && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-2"
                          onClick={() => setAddingProtocolToPackId(pack.id)}
                        >
                          <Plus className="w-3 h-3 mr-2" /> Add Protocol
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
                
                <CardFooter className="pt-0 pb-4 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-1"
                    onClick={() => handleClone(pack.id)}
                    data-testid={`button-clone-${pack.id}`}
                  >
                    <Copy className="w-3 h-3" /> Clone
                  </Button>
                  {pack.isEditable && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEdit(pack)}
                        data-testid={`button-edit-${pack.id}`}
                      >
                        <Edit2 className="w-3 h-3 mr-1" /> Edit
                      </Button>
                      {!pack.isBuiltIn && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deletePack(pack.id)}
                          data-testid={`button-delete-${pack.id}`}
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      )}
                    </>
                  )}
                </CardFooter>
              </Collapsible>
            </Card>
          ))
        )}
      </div>

      {/* Future licensing note */}
      <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Coming Soon: Share & License Packs
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                In a future update, you'll be able to share your packs with others or offer them 
                for licensing. For now, all packs stay private and local.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
