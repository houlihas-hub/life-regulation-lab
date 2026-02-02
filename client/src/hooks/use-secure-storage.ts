/**
 * Secure Storage Hook
 * 
 * Drop-in replacement for useLocalStorage that uses encrypted IndexedDB.
 * Maintains the same interface but adds encryption at rest.
 * 
 * Key Differences from useLocalStorage:
 * - Async operations (values may be undefined briefly on mount)
 * - Requires PIN to be unlocked first
 * - Data is encrypted before storage
 * 
 * Usage:
 * const [value, setValue] = useSecureStorage('key', defaultValue);
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { secureStorage } from '@/lib/secure-storage';

// Debounce timer for writes
const WRITE_DEBOUNCE_MS = 100;

/**
 * Hook for encrypted storage with same interface as useLocalStorage
 * 
 * @param key - Storage key
 * @param initialValue - Default value if key doesn't exist
 * @returns [value, setValue] tuple
 */
export function useSecureStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const pendingValue = useRef<T | null>(null);

  // Load value from secure storage on mount
  useEffect(() => {
    let mounted = true;

    async function loadValue() {
      if (!secureStorage.isUnlocked()) {
        // Storage not unlocked yet, use initial value
        return;
      }

      try {
        const value = await secureStorage.get<T>(key);
        if (mounted) {
          if (value !== null) {
            setStoredValue(value);
          }
          setIsLoaded(true);
        }
      } catch (err) {
        console.error(`[useSecureStorage] Failed to load ${key}:`, err);
        if (mounted) {
          setIsLoaded(true);
        }
      }
    }

    loadValue();

    return () => {
      mounted = false;
    };
  }, [key, initialValue]);

  // Debounced write to storage
  const writeToStorage = useCallback(async (value: T) => {
    if (!secureStorage.isUnlocked()) {
      console.warn('[useSecureStorage] Cannot write: storage is locked');
      return;
    }

    try {
      await secureStorage.set(key, value);
    } catch (err) {
      console.error(`[useSecureStorage] Failed to save ${key}:`, err);
    }
  }, [key]);

  // Set value with debounced persistence
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue((prev) => {
      const newValue = value instanceof Function ? value(prev) : value;
      
      // Store pending value for debounced write
      pendingValue.current = newValue;

      // Clear existing timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Set new debounced write
      debounceTimer.current = setTimeout(() => {
        if (pendingValue.current !== null) {
          writeToStorage(pendingValue.current);
          pendingValue.current = null;
        }
      }, WRITE_DEBOUNCE_MS);

      return newValue;
    });
  }, [writeToStorage]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
        // Flush pending write on unmount
        if (pendingValue.current !== null) {
          writeToStorage(pendingValue.current);
        }
      }
    };
  }, [writeToStorage]);

  return [storedValue, setValue];
}

/**
 * Hook to check if secure storage is ready
 */
export function useSecureStorageReady(): boolean {
  const [ready, setReady] = useState(secureStorage.isUnlocked());

  useEffect(() => {
    // Check periodically if storage becomes unlocked
    const check = () => setReady(secureStorage.isUnlocked());
    const interval = setInterval(check, 100);
    return () => clearInterval(interval);
  }, []);

  return ready;
}

export default useSecureStorage;
