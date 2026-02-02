/**
 * Biometric Settings Component
 * 
 * Allows users to enable or disable biometric authentication (Face ID, Touch ID, etc.)
 * This should be placed in the app's Settings page.
 * 
 * Requirements:
 * - User must be unlocked (have entered PIN at least once this session)
 * - Device must support WebAuthn platform authenticator
 * - PIN is required to enable biometrics (for security)
 */

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Fingerprint, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { usePin } from '@/hooks/use-pin';

export function BiometricSettings() {
  const {
    biometricAvailable,
    biometricEnabled,
    enableBiometrics,
    disableBiometrics,
    isLoading,
    error,
    clearError,
  } = usePin();

  const [showEnableDialog, setShowEnableDialog] = useState(false);
  const [pin, setPin] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Reset states when dialog closes
  useEffect(() => {
    if (!showEnableDialog) {
      setPin('');
      setLocalError(null);
      setSuccess(false);
    }
  }, [showEnableDialog]);

  const handleToggle = useCallback(async (enabled: boolean) => {
    clearError();
    setLocalError(null);

    if (enabled) {
      // Show dialog to enter PIN for enabling
      setShowEnableDialog(true);
    } else {
      // Disable biometrics directly
      await disableBiometrics();
    }
  }, [disableBiometrics, clearError]);

  const handleEnableBiometrics = useCallback(async () => {
    setLocalError(null);

    if (pin.length < 4) {
      setLocalError('Please enter your PIN');
      return;
    }

    const success = await enableBiometrics(pin);
    
    if (success) {
      setSuccess(true);
      // Close dialog after brief success message
      setTimeout(() => {
        setShowEnableDialog(false);
      }, 1500);
    } else {
      setLocalError('Failed to enable biometrics. Please check your PIN and try again.');
    }
  }, [pin, enableBiometrics]);

  const handlePinChange = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 6);
    setPin(cleaned);
    setLocalError(null);
  }, []);

  // Don't show if biometrics not available on this device
  if (!biometricAvailable) {
    return null;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Fingerprint className="w-5 h-5" />
            Biometric Unlock
          </CardTitle>
          <CardDescription>
            Use Face ID, Touch ID, or Windows Hello to unlock the app quickly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="biometric-toggle">Enable biometric unlock</Label>
              <p className="text-sm text-muted-foreground">
                {biometricEnabled 
                  ? 'You can unlock with biometrics' 
                  : 'Use your face or fingerprint to unlock'
                }
              </p>
            </div>
            <Switch
              id="biometric-toggle"
              checked={biometricEnabled}
              onCheckedChange={handleToggle}
              disabled={isLoading}
              data-testid="switch-biometric-toggle"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Enable biometrics dialog - requires PIN confirmation */}
      <Dialog open={showEnableDialog} onOpenChange={setShowEnableDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint className="w-5 h-5" />
              Enable Biometric Unlock
            </DialogTitle>
            <DialogDescription>
              Enter your PIN to set up biometric unlock. This will let you unlock the app 
              with Face ID, Touch ID, or Windows Hello.
            </DialogDescription>
          </DialogHeader>

          {success ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
              <p className="text-lg font-medium">Biometrics Enabled!</p>
              <p className="text-sm text-muted-foreground">
                You can now unlock the app with your face or fingerprint.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="enable-pin">Your PIN</Label>
                  <Input
                    id="enable-pin"
                    type="password"
                    value={pin}
                    onChange={(e) => handlePinChange(e.target.value)}
                    placeholder="Enter your PIN"
                    maxLength={6}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="current-password"
                    className="text-lg tracking-widest"
                    data-testid="input-enable-biometric-pin"
                  />
                </div>

                {localError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{localError}</AlertDescription>
                  </Alert>
                )}

                <p className="text-xs text-muted-foreground">
                  Your PIN is needed to securely set up biometric unlock. 
                  The biometric data stays on your device and is never stored by this app.
                </p>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowEnableDialog(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEnableBiometrics}
                  disabled={isLoading || pin.length < 4}
                  data-testid="button-confirm-enable-biometric"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Setting up...
                    </>
                  ) : (
                    <>
                      <Fingerprint className="w-4 h-4 mr-2" />
                      Enable Biometrics
                    </>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default BiometricSettings;
