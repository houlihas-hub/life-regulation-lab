import { useSettings } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Download, Upload, Moon, Sun, Contrast, Palette } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export default function Settings() {
  const { theme, setTheme, resetAllData } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.remove('dark', 'high-contrast');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'high-contrast') {
      document.documentElement.classList.add('dark', 'high-contrast');
    }
  }, [theme]);

  const exportData = () => {
    const data = {
      manual: localStorage.getItem('life-lab-manual'),
      cycles: localStorage.getItem('life-lab-cycles'),
      experiments: localStorage.getItem('life-lab-experiments'),
      bodyFactors: localStorage.getItem('life-lab-body-factors'),
      protocols: localStorage.getItem('life-lab-protocols'),
      insights: localStorage.getItem('life-lab-insights'),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-lab-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        // Validate and import
        if (data.manual) localStorage.setItem('life-lab-manual', data.manual);
        if (data.cycles) localStorage.setItem('life-lab-cycles', data.cycles);
        if (data.experiments) localStorage.setItem('life-lab-experiments', data.experiments);
        if (data.bodyFactors) localStorage.setItem('life-lab-body-factors', data.bodyFactors);
        if (data.protocols) localStorage.setItem('life-lab-protocols', data.protocols);
        if (data.insights) localStorage.setItem('life-lab-insights', data.insights);
        
        alert('Data imported successfully! The page will reload.');
        window.location.reload();
      } catch (err) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your data and preferences.</p>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              Appearance
            </CardTitle>
            <CardDescription>Choose a theme that works best for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              <Button 
                variant={theme === 'calm' ? 'default' : 'outline'} 
                onClick={() => setTheme('calm')}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-calm"
              >
                <Sun className="w-5 h-5" />
                <span className="text-xs">Calm Light</span>
              </Button>
              <Button 
                variant={theme === 'dark' ? 'default' : 'outline'} 
                onClick={() => setTheme('dark')}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-dark"
              >
                <Moon className="w-5 h-5" />
                <span className="text-xs">Dark Mode</span>
              </Button>
              <Button 
                variant={theme === 'high-contrast' ? 'default' : 'outline'} 
                onClick={() => setTheme('high-contrast')}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-contrast"
              >
                <Contrast className="w-5 h-5" />
                <span className="text-xs">High Contrast</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              All data is stored locally in your browser. Export it regularly for backup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Export Data</h4>
                <p className="text-xs text-muted-foreground">Download all your logs, manual, protocols, and more.</p>
              </div>
              <Button onClick={exportData} variant="outline" className="gap-2" data-testid="button-export">
                <Download className="w-4 h-4" /> Export JSON
              </Button>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <div>
                <h4 className="font-medium">Import Data</h4>
                <p className="text-xs text-muted-foreground">Restore from a previous export file.</p>
              </div>
              <div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept=".json" 
                  onChange={handleImport} 
                  className="hidden" 
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  variant="outline" 
                  className="gap-2"
                  data-testid="button-import"
                >
                  <Upload className="w-4 h-4" /> Import JSON
                </Button>
              </div>
            </div>
            
            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
              </div>
              <Button onClick={resetAllData} variant="destructive" className="gap-2" data-testid="button-reset">
                <AlertTriangle className="w-4 h-4" /> Reset Everything
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Storage Info */}
        <Card className="border-muted">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              Your data is stored locally on this device only. It never leaves your browser. 
              Export regularly to back up your information.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
