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

import { useEffect } from 'react';
import { usePin } from '@/hooks/use-pin';
import { PinSetup } from './PinSetup';
import { PinEntry } from './PinEntry';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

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
    // Biometric authentication
    biometricAvailable,
    biometricEnabled,
    unlockWithBiometrics,
  } = usePin();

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
