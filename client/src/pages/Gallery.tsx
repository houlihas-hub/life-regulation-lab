import { useState } from "react";
import { Link } from "wouter";
import { useTemplates, useProtocolPacks, Template, ProtocolPack, TemplateType } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Package, 
  Search,
  Beaker,
  BookOpen,
  LayoutDashboard,
  Lock,
  Tag,
  ArrowRight,
  Power,
  User,
  Sparkles,
  Grid3X3
} from "lucide-react";

const TEMPLATE_TYPE_CONFIG: Record<TemplateType, { label: string; icon: typeof FileText; color: string }> = {
  protocol: { label: 'Protocol', icon: FileText, color: 'text-blue-500' },
  experiment: { label: 'Experiment', icon: Beaker, color: 'text-green-500' },
  reflection: { label: 'Reflection', icon: BookOpen, color: 'text-purple-500' },
  dashboard: { label: 'Dashboard', icon: LayoutDashboard, color: 'text-amber-500' },
};

export default function Gallery() {
  const { templates } = useTemplates();
  const { packs, enabledPacks } = useProtocolPacks();
  const [activeTab, setActiveTab] = useState<'all' | 'templates' | 'packs'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredPacks = packs.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalItems = templates.length + packs.length;
  const userCreatedTemplates = templates.filter(t => !t.isBuiltIn).length;
  const userCreatedPacks = packs.filter(p => !p.isBuiltIn).length;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground" data-testid="text-page-title">
            <Grid3X3 className="w-8 h-8 inline-block mr-2 text-primary" />
            Gallery
          </h1>
          <p className="text-muted-foreground mt-2">Browse all your templates and protocol packs</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search templates and packs..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-gallery"
        />
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{totalItems}</div>
            <div className="text-sm text-muted-foreground">Total Items</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-500">{templates.length}</div>
            <div className="text-sm text-muted-foreground">Templates</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-500">{packs.length}</div>
            <div className="text-sm text-muted-foreground">Packs</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-500">{enabledPacks.length}</div>
            <div className="text-sm text-muted-foreground">Active Packs</div>
          </CardContent>
        </Card>
      </div>

      {/* User creations highlight */}
      {(userCreatedTemplates > 0 || userCreatedPacks > 0) && (
        <Card className="bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <div>
                <p className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  Your Creations
                </p>
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  You've created {userCreatedTemplates} custom template{userCreatedTemplates !== 1 ? 's' : ''} and {userCreatedPacks} custom pack{userCreatedPacks !== 1 ? 's' : ''}.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'all' | 'templates' | 'packs')}>
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            All ({filteredTemplates.length + filteredPacks.length})
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <FileText className="w-4 h-4 mr-1" />
            Templates ({filteredTemplates.length})
          </TabsTrigger>
          <TabsTrigger value="packs" data-testid="tab-packs">
            <Package className="w-4 h-4 mr-1" />
            Packs ({filteredPacks.length})
          </TabsTrigger>
        </TabsList>

        {/* All Tab */}
        <TabsContent value="all" className="mt-6 space-y-6">
          {/* Templates Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Templates
              </h2>
              <Link href="/templates">
                <Button variant="ghost" size="sm" className="gap-1">
                  View All <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.slice(0, 6).map(template => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
            {filteredTemplates.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No templates match your search.</p>
            )}
          </div>

          {/* Packs Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-green-500" />
                Protocol Packs
              </h2>
              <Link href="/packs">
                <Button variant="ghost" size="sm" className="gap-1">
                  View All <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {filteredPacks.slice(0, 4).map(pack => (
                <PackCard key={pack.id} pack={pack} />
              ))}
            </div>
            {filteredPacks.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No packs match your search.</p>
            )}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map(template => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
          {filteredTemplates.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No templates match your search.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Packs Tab */}
        <TabsContent value="packs" className="mt-6">
          <div className="grid md:grid-cols-2 gap-4">
            {filteredPacks.map(pack => (
              <PackCard key={pack.id} pack={pack} />
            ))}
          </div>
          {filteredPacks.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No packs match your search.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/templates">
            <Button variant="outline" className="gap-2">
              <FileText className="w-4 h-4" /> Create Template
            </Button>
          </Link>
          <Link href="/packs">
            <Button variant="outline" className="gap-2">
              <Package className="w-4 h-4" /> Create Pack
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function TemplateCard({ template }: { template: Template }) {
  const config = TEMPLATE_TYPE_CONFIG[template.type];
  const Icon = config.icon;
  
  return (
    <Card className="hover-elevate" data-testid={`card-gallery-template-${template.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.color}`} />
            <CardTitle className="text-base">{template.name}</CardTitle>
          </div>
          {template.isBuiltIn && (
            <Badge variant="outline" className="gap-1 text-xs">
              <Lock className="w-3 h-3" />
            </Badge>
          )}
        </div>
        <CardDescription className="text-xs line-clamp-2">{template.description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1">
          {template.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">
              <Tag className="w-2 h-2 mr-1" />
              {tag}
            </Badge>
          ))}
          {template.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">+{template.tags.length - 3}</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function PackCard({ pack }: { pack: ProtocolPack }) {
  return (
    <Card className={`hover-elevate ${!pack.isEnabled ? 'opacity-60' : ''}`} data-testid={`card-gallery-pack-${pack.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">{pack.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {pack.isEnabled && (
              <Badge variant="default" className="gap-1 text-xs bg-green-500">
                <Power className="w-3 h-3" /> Active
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
      <CardContent className="pt-0 space-y-2">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" /> {pack.author}
          </span>
          <span>{pack.protocols.length} protocols</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {pack.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">
              <Tag className="w-2 h-2 mr-1" />
              {tag}
            </Badge>
          ))}
          {pack.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">+{pack.tags.length - 3}</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
