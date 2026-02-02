/**
 * PIN Setup Component
 * 
 * Displayed when user needs to create their first PIN.
 * Includes PIN entry, confirmation, and clear guidance.
 * 
 * ND-Friendly Design:
 * - Clear, step-by-step instructions
 * - Visual feedback for each digit
 * - Non-alarming error messages
 * - No time pressure
 */

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Eye, EyeOff, Shield, AlertCircle } from 'lucide-react';

interface PinSetupProps {
  onSetup: (pin: string, confirmPin: string) => Promise<boolean>;
  error: string | null;
  isLoading: boolean;
  hasMigrationData: boolean;
}

export function PinSetup({ onSetup, error, isLoading, hasMigrationData }: PinSetupProps) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handlePinChange = useCallback((value: string, setter: (v: string) => void) => {
    // Only allow digits, max 6
    const cleaned = value.replace(/\D/g, '').slice(0, 6);
    setter(cleaned);
    setLocalError(null);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Validate
    if (pin.length < 4) {
      setLocalError('PIN must be at least 4 digits');
      return;
    }
    if (pin !== confirmPin) {
      setLocalError('PINs do not match');
      return;
    }

    await onSetup(pin, confirmPin);
  }, [pin, confirmPin, onSetup]);

  const displayError = localError || error;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Set Up Your PIN</CardTitle>
          <CardDescription className="text-base">
            Create a 4-6 digit PIN to protect your data. This PIN encrypts all your information locally.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {hasMigrationData && (
            <Alert className="bg-primary/5 border-primary/20">
              <Lock className="h-4 w-4" />
              <AlertDescription>
                Your existing data will be encrypted and secured after you set up your PIN.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pin">Create PIN</Label>
              <div className="relative">
                <Input
                  id="pin"
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value, setPin)}
                  placeholder="Enter 4-6 digits"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="new-password"
                  className="pr-10 text-lg tracking-widest"
                  data-testid="input-pin"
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
              <p className="text-xs text-muted-foreground">
                {pin.length}/6 digits
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPin">Confirm PIN</Label>
              <div className="relative">
                <Input
                  id="confirmPin"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPin}
                  onChange={(e) => handlePinChange(e.target.value, setConfirmPin)}
                  placeholder="Enter PIN again"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="new-password"
                  className="pr-10 text-lg tracking-widest"
                  data-testid="input-confirm-pin"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirm(!showConfirm)}
                  data-testid="button-toggle-confirm-visibility"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {displayError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{displayError}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || pin.length < 4}
              data-testid="button-create-pin"
            >
              {isLoading ? 'Setting up...' : 'Create PIN'}
            </Button>
          </form>

          <div className="text-center space-y-2 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              <strong>Important:</strong> If you forget your PIN, your data cannot be recovered.
            </p>
            <p className="text-xs text-muted-foreground">
              Your data never leaves this device and is encrypted with your PIN.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PinSetup;
