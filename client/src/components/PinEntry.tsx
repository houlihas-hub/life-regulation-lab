/**
 * PIN Entry Component
 * 
 * Displayed when user needs to enter their PIN to unlock.
 * Clean, focused interface with gentle error handling.
 * 
 * ND-Friendly Design:
 * - Single focus: enter PIN
 * - Clear feedback
 * - Non-threatening error messages
 * - Option to reset if truly forgotten
 * - Optional biometric authentication for convenience
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Lock, Eye, EyeOff, AlertCircle, Trash2, Fingerprint } from 'lucide-react';

interface PinEntryProps {
  onUnlock: (pin: string) => Promise<boolean>;
  onReset: () => Promise<void>;
  onBiometricUnlock?: () => Promise<boolean>;
  error: string | null;
  attempts: number;
  isLoading: boolean;
  biometricAvailable?: boolean;
  biometricEnabled?: boolean;
}

export function PinEntry({ 
  onUnlock, 
  onReset, 
  onBiometricUnlock,
  error, 
  attempts, 
  isLoading,
  biometricAvailable = false,
  biometricEnabled = false,
}: PinEntryProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [biometricError, setBiometricError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Attempt biometric unlock when biometrics become available and enabled
  useEffect(() => {
    if (biometricAvailable && biometricEnabled && onBiometricUnlock) {
      // Small delay to let the UI render first
      const timer = setTimeout(() => {
        handleBiometricUnlock();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [biometricAvailable, biometricEnabled, onBiometricUnlock, handleBiometricUnlock]);

  // Focus input on mount (after biometric attempt)
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handlePinChange = useCallback((value: string) => {
    // Only allow digits, max 6
    const cleaned = value.replace(/\D/g, '').slice(0, 6);
    setPin(cleaned);
    setBiometricError(null); // Clear biometric error when typing
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;

    const success = await onUnlock(pin);
    if (!success) {
      setPin('');
      inputRef.current?.focus();
    }
  }, [pin, onUnlock]);

  const handleReset = useCallback(async () => {
    await onReset();
  }, [onReset]);

  const handleBiometricUnlock = useCallback(async () => {
    if (!onBiometricUnlock) return;
    
    setBiometricError(null);
    const success = await onBiometricUnlock();
    
    if (!success) {
      // Don't show error if user just cancelled - focus on PIN input
      inputRef.current?.focus();
    }
  }, [onBiometricUnlock]);

  // Show biometric button if available and enabled
  const showBiometricButton = biometricAvailable && biometricEnabled && onBiometricUnlock;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription className="text-base">
            {showBiometricButton 
              ? 'Use biometrics or enter your PIN to continue'
              : 'Enter your PIN to access your data'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Biometric unlock button - shown prominently if available */}
          {showBiometricButton && (
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full h-14 text-base gap-3"
                onClick={handleBiometricUnlock}
                disabled={isLoading}
                data-testid="button-biometric-unlock"
              >
                <Fingerprint className="w-6 h-6" />
                Use Face ID / Touch ID
              </Button>
              
              {biometricError && (
                <p className="text-sm text-muted-foreground text-center">
                  {biometricError}
                </p>
              )}
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    or use your PIN
                  </span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pin">Your PIN</Label>
              <div className="relative">
                <Input
                  ref={inputRef}
                  id="pin"
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value)}
                  placeholder="Enter your PIN"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="current-password"
                  className="pr-10 text-lg tracking-widest"
                  data-testid="input-unlock-pin"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPin(!showPin)}
                  data-testid="button-toggle-pin-visibility"
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || pin.length < 4}
              data-testid="button-unlock"
            >
              {isLoading ? 'Unlocking...' : 'Unlock'}
            </Button>
          </form>

          <div className="pt-4 border-t">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  data-testid="button-forgot-pin"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Forgot PIN? Reset everything
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset All Data?</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <p>
                      If you've forgotten your PIN, your encrypted data cannot be recovered.
                    </p>
                    <p>
                      Resetting will <strong>permanently delete all your data</strong> and let you start fresh with a new PIN.
                    </p>
                    <p className="text-destructive font-medium">
                      This action cannot be undone.
                    </p>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-reset">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleReset}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-confirm-reset"
                  >
                    Yes, Delete Everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {attempts > 2 && (
            <p className="text-xs text-center text-muted-foreground">
              Take your time. There's no limit on attempts.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default PinEntry;
