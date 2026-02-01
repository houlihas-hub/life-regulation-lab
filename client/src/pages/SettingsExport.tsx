import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Settings, 
  Download,
  Upload,
  Palette,
  Puzzle,
  Shield,
  Database,
  Trash2,
  Plus,
  Check,
  AlertTriangle,
  Code,
  Package,
  Sparkles,
  Archive,
  Eye,
  EyeOff
} from 'lucide-react';
import { useEcosystem, ThemeConfig, UserProfileExport } from '@/hooks/use-data';
import { format } from 'date-fns';
import { CompactBrandFooter } from '@/components/BrandFooter';

export default function SettingsExport() {
  const {
    plugins,
    activePlugins,
    themes,
    activeTheme,
    activeThemeId,
    advancedSettings,
    installPlugin,
    uninstallPlugin,
    togglePlugin,
    createTheme,
    deleteTheme,
    setActiveTheme,
    updateAdvancedSettings,
    exportProfile,
    importProfile,
    getDefaultThemes,
  } = useEcosystem();

  const [showThemeDialog, setShowThemeDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [exportSections, setExportSections] = useState({
    operatingManual: true,
    cycles: true,
    experiments: true,
    protocols: true,
    routines: true,
    contexts: true,
    personas: true,
    projects: true,
    environments: true,
    automations: true,
    settings: true,
  });
  const [newTheme, setNewTheme] = useState({
    name: '',
    description: '',
    colors: {
      primary: '#6366F1',
      secondary: '#8B5CF6',
      accent: '#06B6D4',
      background: '#F8FAFC',
      foreground: '#1E293B',
      muted: '#94A3B8',
      border: '#E2E8F0',
    },
    borderRadius: 'md' as ThemeConfig['borderRadius'],
  });
  const [importData, setImportData] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = exportProfile(exportSections);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-regulation-lab-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportDialog(false);
  };

  const handleImport = () => {
    try {
      const data = JSON.parse(importData) as UserProfileExport;
      const success = importProfile(data);
      if (success) {
        setShowImportDialog(false);
        setImportData('');
      }
    } catch (e) {
      console.error('Failed to import:', e);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImportData(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleCreateTheme = () => {
    if (!newTheme.name) return;
    createTheme(newTheme);
    setNewTheme({
      name: '',
      description: '',
      colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#06B6D4',
        background: '#F8FAFC',
        foreground: '#1E293B',
        muted: '#94A3B8',
        border: '#E2E8F0',
      },
      borderRadius: 'md',
    });
    setShowThemeDialog(false);
  };

  const addDefaultThemes = () => {
    const defaults = getDefaultThemes();
    defaults.forEach(theme => createTheme(theme));
  };

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Settings className="h-6 w-6 text-primary" />
            Settings & Export
          </h1>
          <p className="text-muted-foreground mt-1">
            Customize your experience and manage your data
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-export">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export Your Data</DialogTitle>
                <DialogDescription>
                  Choose what to include in your export
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                {Object.entries(exportSections).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <Label htmlFor={key} className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</Label>
                    <Checkbox
                      id={key}
                      checked={value}
                      onCheckedChange={(checked) => 
                        setExportSections({ ...exportSections, [key]: !!checked })
                      }
                      data-testid={`checkbox-export-${key}`}
                    />
                  </div>
                ))}

                <Button onClick={handleExport} className="w-full" data-testid="button-confirm-export">
                  <Download className="h-4 w-4 mr-2" />
                  Download Export
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-import">
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Data</DialogTitle>
                <DialogDescription>
                  Restore from a previous export
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Upload File</Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-select-file"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Select File
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Or Paste JSON</Label>
                  <Textarea
                    placeholder='{"version": "30.0.0", ...}'
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    className="font-mono text-xs"
                    rows={6}
                    data-testid="textarea-import"
                  />
                </div>

                <Button 
                  onClick={handleImport} 
                  className="w-full"
                  disabled={!importData}
                  data-testid="button-confirm-import"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="themes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="themes" data-testid="tab-themes">
            <Palette className="h-4 w-4 mr-2" />
            Themes
          </TabsTrigger>
          <TabsTrigger value="plugins" data-testid="tab-plugins">
            <Puzzle className="h-4 w-4 mr-2" />
            Plugins
          </TabsTrigger>
          <TabsTrigger value="advanced" data-testid="tab-advanced">
            <Code className="h-4 w-4 mr-2" />
            Advanced
          </TabsTrigger>
          <TabsTrigger value="data" data-testid="tab-data">
            <Database className="h-4 w-4 mr-2" />
            Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="themes" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium">Visual Themes</h2>
              <p className="text-sm text-muted-foreground">Customize the look and feel</p>
            </div>
            <div className="flex gap-2">
              {themes.length === 0 && (
                <Button variant="outline" onClick={addDefaultThemes} data-testid="button-add-default-themes">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Defaults
                </Button>
              )}
              <Dialog open={showThemeDialog} onOpenChange={setShowThemeDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-theme">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Theme
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Create Theme</DialogTitle>
                    <DialogDescription>
                      Design your own color scheme
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="theme-name">Theme Name</Label>
                      <Input
                        id="theme-name"
                        placeholder="e.g., Ocean Calm"
                        value={newTheme.name}
                        onChange={(e) => setNewTheme({ ...newTheme, name: e.target.value })}
                        data-testid="input-theme-name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="theme-description">Description</Label>
                      <Input
                        id="theme-description"
                        placeholder="What's this theme about?"
                        value={newTheme.description}
                        onChange={(e) => setNewTheme({ ...newTheme, description: e.target.value })}
                        data-testid="input-theme-description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(newTheme.colors).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <Label className="capitalize text-xs">{key}</Label>
                          <div className="flex gap-2">
                            <Input
                              type="color"
                              value={value}
                              onChange={(e) => setNewTheme({
                                ...newTheme,
                                colors: { ...newTheme.colors, [key]: e.target.value }
                              })}
                              className="w-10 h-8 p-0 border-0"
                              data-testid={`input-color-${key}`}
                            />
                            <Input
                              value={value}
                              onChange={(e) => setNewTheme({
                                ...newTheme,
                                colors: { ...newTheme.colors, [key]: e.target.value }
                              })}
                              className="font-mono text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button 
                      onClick={handleCreateTheme} 
                      className="w-full"
                      disabled={!newTheme.name}
                      data-testid="button-save-theme"
                    >
                      Create Theme
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {themes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No themes yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Add default themes or create your own
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {themes.map((theme) => (
                <Card 
                  key={theme.id} 
                  className={`hover-elevate cursor-pointer ${activeThemeId === theme.id ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => setActiveTheme(theme.id)}
                  data-testid={`card-theme-${theme.id}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {theme.name}
                          {activeThemeId === theme.id && (
                            <Check className="h-4 w-4 text-primary" />
                          )}
                        </CardTitle>
                        {theme.description && (
                          <CardDescription>{theme.description}</CardDescription>
                        )}
                      </div>
                      {theme.isBuiltIn && (
                        <Badge variant="outline">Built-in</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-1 mb-3">
                      {Object.values(theme.colors).map((color, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full border"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    {!theme.isBuiltIn && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteTheme(theme.id);
                        }}
                        data-testid={`button-delete-theme-${theme.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="plugins" className="space-y-4">
          <div>
            <h2 className="text-lg font-medium">Plugins</h2>
            <p className="text-sm text-muted-foreground">
              Extend functionality with optional modules (coming soon)
            </p>
          </div>

          <Card className="bg-muted/50">
            <CardContent className="p-6 text-center">
              <Puzzle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="font-medium">Plugin System Coming Soon</p>
              <p className="text-sm text-muted-foreground mt-1">
                The plugin architecture is being built to allow community extensions
              </p>
            </CardContent>
          </Card>

          {plugins.length > 0 && (
            <div className="space-y-2">
              {plugins.map((plugin) => (
                <Card key={plugin.id} data-testid={`card-plugin-${plugin.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium">{plugin.name}</p>
                        <p className="text-sm text-muted-foreground">{plugin.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={plugin.status === 'active' ? 'default' : 'outline'}>
                          {plugin.status}
                        </Badge>
                        <Switch
                          checked={plugin.status === 'active'}
                          onCheckedChange={() => togglePlugin(plugin.id)}
                          data-testid={`switch-plugin-${plugin.id}`}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <div>
            <h2 className="text-lg font-medium">Advanced Settings</h2>
            <p className="text-sm text-muted-foreground">Power user options</p>
          </div>

          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Developer Mode</p>
                  <p className="text-sm text-muted-foreground">Show debug information</p>
                </div>
                <Switch
                  checked={advancedSettings.enableDeveloperMode}
                  onCheckedChange={(checked) => updateAdvancedSettings({ enableDeveloperMode: checked })}
                  data-testid="switch-developer-mode"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Experimental Features</p>
                  <p className="text-sm text-muted-foreground">Try new features before release</p>
                </div>
                <Switch
                  checked={advancedSettings.showExperimentalFeatures}
                  onCheckedChange={(checked) => updateAdvancedSettings({ showExperimentalFeatures: checked })}
                  data-testid="switch-experimental"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Plugins</p>
                  <p className="text-sm text-muted-foreground">Allow installing plugins</p>
                </div>
                <Switch
                  checked={advancedSettings.enablePlugins}
                  onCheckedChange={(checked) => updateAdvancedSettings({ enablePlugins: checked })}
                  data-testid="switch-plugins"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-Archive</p>
                  <p className="text-sm text-muted-foreground">
                    Archive old data after {advancedSettings.autoArchiveDays} days
                  </p>
                </div>
                <Switch
                  checked={advancedSettings.autoArchiveEnabled}
                  onCheckedChange={(checked) => updateAdvancedSettings({ autoArchiveEnabled: checked })}
                  data-testid="switch-auto-archive"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="retention">Data Retention (days)</Label>
                <Input
                  id="retention"
                  type="number"
                  value={advancedSettings.dataRetentionDays}
                  onChange={(e) => updateAdvancedSettings({ dataRetentionDays: parseInt(e.target.value) || 365 })}
                  data-testid="input-retention"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Custom CSS</p>
                  <p className="text-sm text-muted-foreground">Apply custom styles</p>
                </div>
                <Switch
                  checked={advancedSettings.customCssEnabled}
                  onCheckedChange={(checked) => updateAdvancedSettings({ customCssEnabled: checked })}
                  data-testid="switch-custom-css"
                />
              </div>

              {advancedSettings.customCssEnabled && (
                <Textarea
                  placeholder="/* Your custom CSS here */"
                  value={advancedSettings.customCss || ''}
                  onChange={(e) => updateAdvancedSettings({ customCss: e.target.value })}
                  className="font-mono text-xs"
                  rows={6}
                  data-testid="textarea-custom-css"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-4">
          <div>
            <h2 className="text-lg font-medium">Data Management</h2>
            <p className="text-sm text-muted-foreground">Your data, your control</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export All Data
                </CardTitle>
                <CardDescription>
                  Download everything in a portable format
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowExportDialog(true)}
                  data-testid="button-export-all"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Import Data
                </CardTitle>
                <CardDescription>
                  Restore from a backup file
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowImportDialog(true)}
                  data-testid="button-import-all"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Archive className="h-4 w-4" />
                  Archive Old Data
                </CardTitle>
                <CardDescription>
                  Move old entries to archive storage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" data-testid="button-archive">
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </Button>
              </CardContent>
            </Card>

            <Card className="border-destructive/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-destructive">
                  <Trash2 className="h-4 w-4" />
                  Clear All Data
                </CardTitle>
                <CardDescription>
                  Permanently delete everything (cannot be undone)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive" className="w-full" data-testid="button-clear-data">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Data
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Privacy Commitment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                All your data stays on your device. Nothing is sent to servers unless you explicitly enable cloud sync.
                You have complete control over your information.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CompactBrandFooter />
    </div>
  );
}
