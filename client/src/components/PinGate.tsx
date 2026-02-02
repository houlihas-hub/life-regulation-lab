/**
 * PIN Gate Component
 * 
 * Wrapper component that gates the app behind PIN authentication.
 * Shows the appropriate screen based on PIN state.
 * 
 * States:
 * - checking: Loading spinner while determining state
 * - setup: Show PIN setup screen
 * - locked: Show PIN entry screen
 * - unlocked: Render children (the actual app)
 * - error: Show error with recovery options
 */

import { useEffect, useRef } from 'react';
import { usePin } from '@/hooks/use-pin';
import { PinSetup } from './PinSetup';
import { PinEntry } from './PinEntry';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, RefreshCw, Upload, RotateCcw, HardDrive } from 'lucide-react';

interface PinGateProps {
  children: React.ReactNode;
}

export function PinGate({ children }: PinGateProps) {
  const {
    state,
    error,
    attempts,
    isLoading,
    hasPendingMigration,
    initialize,
    setupPin,
    unlock,
    resetAll,
    proceedToSetup,
    // Biometric authentication
    biometricAvailable,
    biometricEnabled,
    unlockWithBiometrics,
  } = usePin();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle backup file import
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonString = event.target?.result as string;
          const parsed = JSON.parse(jsonString);
          
          // Import data to localStorage (will be migrated after PIN setup)
          if (parsed.data && typeof parsed.data === 'object') {
            for (const [key, value] of Object.entries(parsed.data)) {
              if (typeof key === 'string' && key.startsWith('life-lab-')) {
                localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
              }
            }
            // Clear marker so we go to setup (not back to recovery)
            // The marker will be set again when PIN is created via setupPin
            localStorage.removeItem('life-lab-app-initialized');
            // Reinitialize to pick up the imported data and go to setup
            initialize();
          }
        } catch (err) {
          console.error('Failed to import backup:', err);
        }
      };
      reader.readAsText(file);
    }
  };

  // Initialize PIN manager on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Checking state - show loading
  if (state === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Setup state - show PIN setup
  if (state === 'setup') {
    return (
      <PinSetup
        onSetup={setupPin}
        error={error}
        isLoading={isLoading}
        hasMigrationData={hasPendingMigration}
      />
    );
  }

  // Locked state - show PIN entry (with optional biometric unlock)
  if (state === 'locked') {
    return (
      <PinEntry
        onUnlock={unlock}
        onReset={resetAll}
        onBiometricUnlock={unlockWithBiometrics}
        error={error}
        attempts={attempts}
        isLoading={isLoading}
        biometricAvailable={biometricAvailable}
        biometricEnabled={biometricEnabled}
      />
    );
  }

  // Recovery state - IndexedDB was wiped unexpectedly
  if (state === 'recovery') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
              <HardDrive className="w-6 h-6 text-amber-600" />
            </div>
            <CardTitle>Local Data Was Cleared</CardTitle>
            <CardDescription className="text-base">
              It looks like your browser or device cleared your local storage. This can happen when storage space is low or after certain system updates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
              <p>Your data was stored securely on this device. If you have a backup file, you can restore it now. Otherwise, you can start fresh.</p>
            </div>
            
            <div className="flex flex-col gap-3">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json"
                onChange={handleFileImport}
              />
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                className="w-full"
                data-testid="button-restore-backup"
              >
                <Upload className="w-4 h-4 mr-2" />
                Restore from Backup
              </Button>
              <Button
                variant="outline"
                onClick={proceedToSetup}
                className="w-full"
                data-testid="button-start-fresh"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Start Fresh
              </Button>
            </div>
            
            <p className="text-xs text-center text-muted-foreground">
              Starting fresh will create a new, empty profile. All new data will be stored locally and encrypted.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state - show error with recovery
  if (state === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <CardTitle>Something Went Wrong</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              {error || 'An unexpected error occurred while accessing your data.'}
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={initialize} className="w-full" data-testid="button-try-again">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                variant="outline"
                onClick={resetAll}
                className="w-full"
                data-testid="button-reset-all"
              >
                Reset and Start Fresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Unlocked state - render the app
  return <>{children}</>;
}

export default PinGate;
