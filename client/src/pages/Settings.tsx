import { useSettings } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Download, Upload, Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";

export default function Settings() {
  const { resetAllData } = useSettings();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Check initial theme
    if (document.documentElement.classList.contains('dark')) {
      setTheme('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      document.documentElement.classList.add('dark');
      setTheme('dark');
    } else {
      document.documentElement.classList.remove('dark');
      setTheme('light');
    }
  };

  const exportData = () => {
    const data = {
      manual: localStorage.getItem('life-lab-manual'),
      cycles: localStorage.getItem('life-lab-cycles'),
      experiments: localStorage.getItem('life-lab-experiments'),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-lab-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your data and preferences.</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how the lab looks.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="font-medium">Interface Theme</span>
              <Button variant="outline" onClick={toggleTheme} className="w-32">
                {theme === 'light' ? (
                  <>
                    <Sun className="w-4 h-4 mr-2" /> Light
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 mr-2" /> Dark
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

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
                <p className="text-xs text-muted-foreground">Download all your logs and manual sections.</p>
              </div>
              <Button onClick={exportData} variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Export JSON
              </Button>
            </div>
            
            <div className="border-t border-border my-4 pt-4 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
              </div>
              <Button onClick={resetAllData} variant="destructive" className="gap-2">
                <AlertTriangle className="w-4 h-4" /> Reset Everything
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
