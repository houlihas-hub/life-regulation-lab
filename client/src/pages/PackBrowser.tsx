import { useState, useRef } from "react";
import { useProtocolPacks, useContexts, ProtocolPack, PackCategory } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Package, 
  Search,
  Download,
  Upload,
  Copy,
  Power,
  User,
  Tag,
  ChevronRight,
  Eye,
  Lock,
  Sparkles,
  Filter,
  BookOpen,
  Brain,
  Briefcase,
  Moon,
  Zap,
  Heart,
  Activity,
  Shield,
  Users,
  Layers
} from "lucide-react";

const CATEGORY_CONFIG: Record<PackCategory, { label: string; icon: typeof Package; color: string; description: string }> = {
  regulation: { label: 'Regulation', icon: Brain, color: 'text-blue-500', description: 'Core regulation strategies' },
  sensory: { label: 'Sensory', icon: Zap, color: 'text-purple-500', description: 'Sensory management tools' },
  social: { label: 'Social', icon: Users, color: 'text-pink-500', description: 'Social situation support' },
  workplace: { label: 'Workplace', icon: Briefcase, color: 'text-amber-500', description: 'Work environment strategies' },
  sleep: { label: 'Sleep', icon: Moon, color: 'text-indigo-500', description: 'Sleep and wind-down protocols' },
  movement: { label: 'Movement', icon: Activity, color: 'text-green-500', description: 'Physical regulation tools' },
  mindfulness: { label: 'Mindfulness', icon: Heart, color: 'text-rose-500', description: 'Mindfulness practices' },
  emergency: { label: 'Emergency', icon: Shield, color: 'text-red-500', description: 'Crisis intervention tools' },
  practitioner: { label: 'Practitioner', icon: BookOpen, color: 'text-teal-500', description: 'Professional assessment tools' },
  custom: { label: 'Custom', icon: Layers, color: 'text-gray-500', description: 'User-created packs' },
};

export default function PackBrowser() {
  const { 
    packs, 
    enabledPacks,
    togglePack, 
    clonePack,
    exportPack,
    importPack
  } = useProtocolPacks();
  const { activeContext } = useContexts();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PackCategory | 'all'>('all');
  const [previewPack, setPreviewPack] = useState<ProtocolPack | null>(null);
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneTargetId, setCloneTargetId] = useState<string | null>(null);
  const [cloneName, setCloneName] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importJson, setImportJson] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get hidden pack IDs from active context overlay
  const hiddenPackIds = activeContext?.overlay?.hiddenPackIds || [];

  const filteredPacks = packs.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    // Filter out hidden packs based on context
    const notHidden = !hiddenPackIds.includes(p.id);
    return matchesSearch && matchesCategory && notHidden;
  });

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
      toast({ title: "Pack cloned", description: "Your custom copy is ready to edit." });
    }
  };

  const handleExport = (id: string) => {
    const json = exportPack(id);
    if (json) {
      const pack = packs.find(p => p.id === id);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pack?.name.toLowerCase().replace(/\s+/g, '-') || 'pack'}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Pack exported", description: "JSON file downloaded successfully." });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setImportJson(content);
        setImportDialogOpen(true);
      };
      reader.readAsText(file);
    }
  };

  const confirmImport = () => {
    const result = importPack(importJson);
    if (result.success) {
      toast({ title: "Pack imported", description: "The pack has been added to your library." });
      setImportDialogOpen(false);
      setImportJson("");
    } else {
      toast({ title: "Import failed", description: result.error, variant: "destructive" });
    }
  };

  const categoryStats = Object.entries(CATEGORY_CONFIG).map(([key, config]) => ({
    category: key as PackCategory,
    ...config,
    count: packs.filter(p => p.category === key).length,
  })).filter(c => c.count > 0);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">
            <Package className="w-8 h-8 inline-block mr-2 text-primary" />
            Pack Library
          </h1>
          <p className="text-muted-foreground mt-2">Browse, preview, and manage protocol packs</p>
        </div>
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
          <Button 
            variant="outline" 
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-import-pack"
          >
            <Upload className="w-4 h-4 mr-2" /> Import
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search packs..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-packs"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as PackCategory | 'all')}>
        <TabsList className="flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="all" className="gap-1" data-testid="tab-all-packs">
            <Filter className="w-3 h-3" />
            All ({packs.length})
          </TabsTrigger>
          {categoryStats.map(cat => {
            const Icon = cat.icon;
            return (
              <TabsTrigger key={cat.category} value={cat.category} className="gap-1" data-testid={`tab-${cat.category}`}>
                <Icon className={`w-3 h-3 ${cat.color}`} />
                {cat.label} ({cat.count})
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{packs.length}</div>
            <div className="text-sm text-muted-foreground">Total Packs</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-500">{enabledPacks.length}</div>
            <div className="text-sm text-muted-foreground">Active</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-500">
              {enabledPacks.reduce((sum, p) => sum + p.protocols.length, 0)}
            </div>
            <div className="text-sm text-muted-foreground">Active Protocols</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-500">
              {packs.filter(p => !p.isBuiltIn).length}
            </div>
            <div className="text-sm text-muted-foreground">Custom Packs</div>
          </CardContent>
        </Card>
      </div>

      {/* Pack Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPacks.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No packs match your search.</p>
            </CardContent>
          </Card>
        ) : (
          filteredPacks.map(pack => {
            const catConfig = CATEGORY_CONFIG[pack.category] || CATEGORY_CONFIG.custom;
            const CatIcon = catConfig.icon;
            
            return (
              <Card 
                key={pack.id} 
                className={`hover-elevate ${!pack.isEnabled ? 'opacity-70' : ''}`}
                data-testid={`card-pack-${pack.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CatIcon className={`w-5 h-5 ${catConfig.color}`} />
                      <CardTitle className="text-base">{pack.name}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {pack.isPractitionerPack && (
                        <Badge variant="outline" className="gap-1 text-xs bg-teal-50 dark:bg-teal-950 border-teal-200 dark:border-teal-800">
                          <BookOpen className="w-3 h-3 text-teal-600" />
                        </Badge>
                      )}
                      {pack.isBuiltIn && (
                        <Badge variant="outline" className="gap-1 text-xs">
                          <Lock className="w-3 h-3" />
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardDescription className="text-xs line-clamp-2">{pack.description}</CardDescription>
                </CardHeader>
                
                <CardContent className="pt-0 space-y-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {pack.author}
                    </span>
                    <span>v{pack.version}</span>
                    <span>{pack.protocols.length} protocols</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="secondary" className={`text-xs ${catConfig.color}`}>
                      {catConfig.label}
                    </Badge>
                    {pack.tags.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Tag className="w-2 h-2 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                    {pack.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">+{pack.tags.length - 2}</Badge>
                    )}
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Power className={`w-4 h-4 ${pack.isEnabled ? 'text-green-500' : 'text-muted-foreground'}`} />
                      <Switch 
                        checked={pack.isEnabled}
                        onCheckedChange={() => togglePack(pack.id)}
                        data-testid={`switch-enable-${pack.id}`}
                      />
                      <span className="text-xs text-muted-foreground">
                        {pack.isEnabled ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="pt-0 gap-1 flex-wrap">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1"
                    onClick={() => setPreviewPack(pack)}
                    data-testid={`button-preview-${pack.id}`}
                  >
                    <Eye className="w-3 h-3" /> Preview
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1"
                    onClick={() => handleClone(pack.id)}
                    data-testid={`button-clone-${pack.id}`}
                  >
                    <Copy className="w-3 h-3" /> Clone
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1"
                    onClick={() => handleExport(pack.id)}
                    data-testid={`button-export-${pack.id}`}
                  >
                    <Download className="w-3 h-3" /> Export
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewPack} onOpenChange={() => setPreviewPack(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              {previewPack?.name}
            </DialogTitle>
            <DialogDescription>{previewPack?.description}</DialogDescription>
          </DialogHeader>
          
          {previewPack && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" /> {previewPack.author}
                </span>
                <span>v{previewPack.version}</span>
                <Badge variant="secondary">
                  {CATEGORY_CONFIG[previewPack.category]?.label || 'Custom'}
                </Badge>
              </div>
              
              <div className="flex flex-wrap gap-1">
                {previewPack.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    <Tag className="w-2 h-2 mr-1" /> {tag}
                  </Badge>
                ))}
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-3">Protocols ({previewPack.protocols.length})</h4>
                <div className="space-y-2">
                  {previewPack.protocols.map(protocol => (
                    <Card key={protocol.id} className="bg-muted/50">
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <ChevronRight className="w-3 h-3 text-primary" />
                          <span className="font-medium text-sm">{protocol.title}</span>
                          <Badge variant="outline" className="text-xs">{protocol.category}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground pl-5">{protocol.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewPack(null)}>Close</Button>
            {previewPack && (
              <>
                <Button 
                  variant="outline"
                  onClick={() => {
                    handleClone(previewPack.id);
                    setPreviewPack(null);
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" /> Clone
                </Button>
                <Button onClick={() => {
                  togglePack(previewPack.id);
                  setPreviewPack(null);
                }}>
                  <Power className="w-4 h-4 mr-2" /> 
                  {previewPack.isEnabled ? 'Disable' : 'Enable'}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clone Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Pack</DialogTitle>
            <DialogDescription>Create an editable copy of this pack</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <Input 
              value={cloneName}
              onChange={e => setCloneName(e.target.value)}
              placeholder="Enter name for the cloned pack"
              data-testid="input-clone-pack-name"
            />
            <p className="text-xs text-muted-foreground">
              Cloning creates an independent copy you can customize. The original pack remains unchanged.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloneDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmClone} data-testid="button-confirm-clone">Clone Pack</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Pack</DialogTitle>
            <DialogDescription>Review the pack before importing</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {importJson && (() => {
              try {
                const data = JSON.parse(importJson);
                return (
                  <div className="space-y-3">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="font-medium">{data.name || 'Unnamed Pack'}</p>
                      <p className="text-sm text-muted-foreground">{data.description}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <p>Author: {data.author || 'Unknown'}</p>
                      <p>Protocols: {data.protocols?.length || 0}</p>
                      <p>Category: {data.category || 'custom'}</p>
                    </div>
                  </div>
                );
              } catch {
                return <p className="text-destructive">Invalid JSON format</p>;
              }
            })()}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setImportDialogOpen(false);
              setImportJson("");
            }}>Cancel</Button>
            <Button onClick={confirmImport} data-testid="button-confirm-import">Import Pack</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Info Card */}
      <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                How Packs Work
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Enabling a pack adds all its protocols to your Protocol Library. Clone any pack to create 
                your own customized version. Export packs to share with others or backup your creations.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
