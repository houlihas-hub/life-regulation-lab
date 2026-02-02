/**
 * React Hook for PIN Manager
 * 
 * Provides reactive state management for PIN authentication.
 * Use this hook to access PIN state in React components.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  pinManager,
  type PinState,
  type PinManagerState,
} from '@/lib/pin-manager';
import { runMigration, hasDataToMigrate } from '@/lib/migration';

export interface UsePinResult {
  state: PinState;
  error: string | null;
  attempts: number;
  isLoading: boolean;
  hasPendingMigration: boolean;
  initialize: () => Promise<void>;
  setupPin: (pin: string, confirmPin: string) => Promise<boolean>;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
  resetAll: () => Promise<void>;
  clearError: () => void;
}

export function usePin(): UsePinResult {
  const [pinState, setPinState] = useState<PinManagerState>({
    state: 'checking',
    error: null,
    attempts: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [hasPendingMigration, setHasPendingMigration] = useState(false);

  // Subscribe to PIN manager state changes
  useEffect(() => {
    const unsubscribe = pinManager.subscribe((newState) => {
      setPinState(newState);
    });

    return unsubscribe;
  }, []);

  // Check for pending migration on mount
  useEffect(() => {
    setHasPendingMigration(hasDataToMigrate());
  }, []);

  const initialize = useCallback(async () => {
    setIsLoading(true);
    try {
      await pinManager.initialize();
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
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setPinState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    state: pinState.state,
    error: pinState.error,
    attempts: pinState.attempts,
    isLoading,
    hasPendingMigration,
    initialize,
    setupPin,
    unlock,
    lock,
    resetAll,
    clearError,
  };
}

export default usePin;
