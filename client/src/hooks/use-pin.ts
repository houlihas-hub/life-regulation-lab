/**
 * React Hook for PIN Manager
 * 
 * Provides reactive state management for PIN authentication.
 * Use this hook to access PIN state in React components.
 * 
 * Includes biometric authentication support via WebAuthn.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  pinManager,
  type PinState,
  type PinManagerState,
} from '@/lib/pin-manager';
import { runMigration, hasDataToMigrate } from '@/lib/migration';

export interface UsePinResult {
  // State
  state: PinState;
  error: string | null;
  attempts: number;
  isLoading: boolean;
  hasPendingMigration: boolean;
  
  // Biometric state
  biometricAvailable: boolean;
  biometricEnabled: boolean;
  
  // PIN actions
  initialize: () => Promise<void>;
  setupPin: (pin: string, confirmPin: string) => Promise<boolean>;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
  resetAll: () => Promise<void>;
  clearError: () => void;
  
  // Biometric actions
  enableBiometrics: (currentPin: string) => Promise<boolean>;
  disableBiometrics: () => Promise<void>;
  unlockWithBiometrics: () => Promise<boolean>;
}

export function usePin(): UsePinResult {
  const [pinState, setPinState] = useState<PinManagerState>({
    state: 'checking',
    error: null,
    attempts: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [hasPendingMigration, setHasPendingMigration] = useState(false);
  
  // Biometric state
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Subscribe to PIN manager state changes
  useEffect(() => {
    const unsubscribe = pinManager.subscribe((newState) => {
      setPinState(newState);
    });

    return unsubscribe;
  }, []);

  // Check for pending migration and biometric availability on mount
  useEffect(() => {
    setHasPendingMigration(hasDataToMigrate());
    
    // Check biometric availability
    pinManager.isBiometricAvailable().then(setBiometricAvailable);
    pinManager.isBiometricEnabled().then(setBiometricEnabled);
  }, []);

  const initialize = useCallback(async () => {
    setIsLoading(true);
    try {
      await pinManager.initialize();
      // Refresh biometric state after initialize
      const enabled = await pinManager.isBiometricEnabled();
      setBiometricEnabled(enabled);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setupPin = useCallback(async (pin: string, confirmPin: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await pinManager.setupPin(pin, confirmPin);
      
      if (success && hasPendingMigration) {
        // Run migration after PIN setup
        console.log('[usePin] Running migration after PIN setup');
        const result = await runMigration();
        if (!result.success) {
          console.warn('[usePin] Migration had issues:', result);
        }
        setHasPendingMigration(false);
      }
      
      return success;
    } finally {
      setIsLoading(false);
    }
  }, [hasPendingMigration]);

  const unlock = useCallback(async (pin: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await pinManager.unlock(pin);
      
      if (success && hasPendingMigration) {
        // Run migration after unlock (for edge cases)
        console.log('[usePin] Running migration after unlock');
        const result = await runMigration();
        if (!result.success) {
          console.warn('[usePin] Migration had issues:', result);
        }
        setHasPendingMigration(false);
      }
      
      return success;
    } finally {
      setIsLoading(false);
    }
  }, [hasPendingMigration]);

  const lock = useCallback(() => {
    pinManager.lock();
  }, []);

  const resetAll = useCallback(async () => {
    setIsLoading(true);
    try {
      await pinManager.resetAll();
      // Clear localStorage as well
      if (typeof localStorage !== 'undefined') {
        localStorage.clear();
      }
      // Reset biometric state
      setBiometricEnabled(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setPinState((prev) => ({ ...prev, error: null }));
  }, []);

  // ============================================================================
  // BIOMETRIC ACTIONS
  // ============================================================================

  const enableBiometrics = useCallback(async (currentPin: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await pinManager.enableBiometrics(currentPin);
      if (success) {
        setBiometricEnabled(true);
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disableBiometrics = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await pinManager.disableBiometrics();
      setBiometricEnabled(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const unlockWithBiometrics = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await pinManager.unlockWithBiometrics();
      
      if (success && hasPendingMigration) {
        // Run migration after biometric unlock
        console.log('[usePin] Running migration after biometric unlock');
        const result = await runMigration();
        if (!result.success) {
          console.warn('[usePin] Migration had issues:', result);
        }
        setHasPendingMigration(false);
      }
      
      // If biometric failed, the credential may have been removed
      if (!success) {
        const stillEnabled = await pinManager.isBiometricEnabled();
        setBiometricEnabled(stillEnabled);
      }
      
      return success;
    } finally {
      setIsLoading(false);
    }
  }, [hasPendingMigration]);

  return {
    // State
    state: pinState.state,
    error: pinState.error,
    attempts: pinState.attempts,
    isLoading,
    hasPendingMigration,
    
    // Biometric state
    biometricAvailable,
    biometricEnabled,
    
    // PIN actions
    initialize,
    setupPin,
    unlock,
    lock,
    resetAll,
    clearError,
    
    // Biometric actions
    enableBiometrics,
    disableBiometrics,
    unlockWithBiometrics,
  };
}

export default usePin;
