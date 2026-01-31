import { useState } from "react";
import { useTemplates, Template, TemplateType } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  FileText, 
  Beaker, 
  BookOpen, 
  LayoutDashboard,
  Copy,
  Trash2,
  Edit2,
  Lock,
  Tag
} from "lucide-react";

const TYPE_CONFIG: Record<TemplateType, { label: string; icon: typeof FileText; color: string; description: string }> = {
  protocol: { 
    label: 'Protocol', 
    icon: FileText, 
    color: 'text-blue-500',
    description: 'Create reusable regulation strategy templates'
  },
  experiment: { 
    label: 'Experiment', 
    icon: Beaker, 
    color: 'text-green-500',
    description: 'Design templates for testing new approaches'
  },
  reflection: { 
    label: 'Reflection', 
    icon: BookOpen, 
    color: 'text-purple-500',
    description: 'Build check-in and journaling prompts'
  },
  dashboard: { 
    label: 'Dashboard', 
    icon: LayoutDashboard, 
    color: 'text-amber-500',
    description: 'Layout templates for custom dashboards'
  },
};

export default function TemplateBuilder() {
  const { templates, addTemplate, updateTemplate, deleteTemplate, cloneTemplate } = useTemplates();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TemplateType | 'all'>('all');
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneTargetId, setCloneTargetId] = useState<string | null>(null);
  const [cloneName, setCloneName] = useState("");

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'protocol' as TemplateType,
    content: {} as Record<string, unknown>,
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');
  const [contentFields, setContentFields] = useState<{ key: string; value: string }[]>([
    { key: '', value: '' }
  ]);

  const filteredTemplates = activeTab === 'all' 
    ? templates 
    : templates.filter(t => t.type === activeTab);

  const handleSubmit = () => {
    if (formData.name && formData.description) {
      const content: Record<string, unknown> = {};
      contentFields.forEach(field => {
        if (field.key.trim()) {
          try {
            content[field.key] = JSON.parse(field.value);
          } catch {
            content[field.key] = field.value;
          }
        }
      });

      if (editingId) {
        updateTemplate(editingId, { ...formData, content });
        setEditingId(null);
      } else {
        addTemplate({ ...formData, content });
      }
      setIsOpen(false);
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', type: 'protocol', content: {}, tags: [] });
    setTagInput('');
    setContentFields([{ key: '', value: '' }]);
    setEditingId(null);
  };

  const handleEdit = (template: Template) => {
    if (template.isBuiltIn) return;
    
    setFormData({
      name: template.name,
      description: template.description,
      type: template.type,
      content: template.content,
      tags: template.tags,
    });
    
    const fields = Object.entries(template.content).map(([key, value]) => ({
      key,
      value: typeof value === 'string' ? value : JSON.stringify(value, null, 2)
    }));
    setContentFields(fields.length > 0 ? fields : [{ key: '', value: '' }]);
    
    setEditingId(template.id);
    setIsOpen(true);
  };

  const handleClone = (id: string) => {
    const template = templates.find(t => t.id === id);
    if (template) {
      setCloneTargetId(id);
      setCloneName(`${template.name} (Copy)`);
      setCloneDialogOpen(true);
    }
  };

  const confirmClone = () => {
    if (cloneTargetId && cloneName.trim()) {
      cloneTemplate(cloneTargetId, cloneName.trim());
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

  const addContentField = () => {
    setContentFields(prev => [...prev, { key: '', value: '' }]);
  };

  const updateContentField = (index: number, field: 'key' | 'value', value: string) => {
    setContentFields(prev => prev.map((f, i) => 
      i === index ? { ...f, [field]: value } : f
    ));
  };

  const removeContentField = (index: number) => {
    setContentFields(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">Template Builder</h1>
          <p className="text-muted-foreground mt-2">Create reusable layouts for your self-regulation tools</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-template">
              <Plus className="w-4 h-4 mr-2" /> Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Template' : 'Create New Template'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input 
                  value={formData.name} 
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Quick Reset Template"
                  data-testid="input-template-name"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(v: TemplateType) => setFormData(prev => ({ ...prev, type: v }))}
                >
                  <SelectTrigger data-testid="select-template-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <config.icon className={`w-4 h-4 ${config.color}`} />
                          {config.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{TYPE_CONFIG[formData.type].description}</p>
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  value={formData.description} 
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this template is for..."
                  className="h-20"
                  data-testid="textarea-template-description"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Template Fields</Label>
                  <Button type="button" variant="ghost" size="sm" onClick={addContentField}>
                    <Plus className="w-3 h-3 mr-1" /> Add Field
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Define the structure of your template</p>
                
                <div className="space-y-2">
                  {contentFields.map((field, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <Input 
                        placeholder="Field name"
                        value={field.key}
                        onChange={e => updateContentField(index, 'key', e.target.value)}
                        className="flex-1"
                      />
                      <Textarea 
                        placeholder="Value or default"
                        value={field.value}
                        onChange={e => updateContentField(index, 'value', e.target.value)}
                        className="flex-1 h-10 min-h-10"
                      />
                      {contentFields.length > 1 && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon"
                          onClick={() => removeContentField(index)}
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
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
              <Button onClick={handleSubmit} data-testid="button-save-template">
                {editingId ? 'Save Changes' : 'Create Template'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Clone Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Template</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label>New Template Name</Label>
            <Input 
              value={cloneName}
              onChange={e => setCloneName(e.target.value)}
              placeholder="Enter name for the cloned template"
              data-testid="input-clone-name"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloneDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmClone} data-testid="button-confirm-clone">Clone</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Calm informational message */}
      <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Templates help you create consistent structures for your self-regulation practice. 
            Built-in templates can be cloned and customized. Your templates stay private and local.
          </p>
        </CardContent>
      </Card>

      {/* Tabs for filtering */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TemplateType | 'all')}>
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
          {Object.entries(TYPE_CONFIG).map(([key, config]) => (
            <TabsTrigger key={key} value={key} className="gap-1">
              <config.icon className={`w-3 h-3 ${config.color}`} />
              {config.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredTemplates.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No templates yet in this category.</p>
                <p className="text-sm mt-2">Create one to get started!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(template => {
                const config = TYPE_CONFIG[template.type];
                const Icon = config.icon;
                
                return (
                  <Card key={template.id} className="hover-elevate" data-testid={`card-template-${template.id}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Icon className={`w-5 h-5 ${config.color}`} />
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                        </div>
                        {template.isBuiltIn && (
                          <Badge variant="outline" className="gap-1 text-xs">
                            <Lock className="w-3 h-3" /> Built-in
                          </Badge>
                        )}
                      </div>
                      <CardDescription>{template.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-1">
                        {template.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            <Tag className="w-2 h-2 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      
                      <div className="flex gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 gap-1"
                          onClick={() => handleClone(template.id)}
                          data-testid={`button-clone-${template.id}`}
                        >
                          <Copy className="w-3 h-3" /> Clone
                        </Button>
                        {!template.isBuiltIn && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEdit(template)}
                              data-testid={`button-edit-${template.id}`}
                            >
                              <Edit2 className="w-3 h-3" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteTemplate(template.id)}
                              data-testid={`button-delete-${template.id}`}
                            >
                              <Trash2 className="w-3 h-3 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
