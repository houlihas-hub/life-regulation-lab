/**
 * PIN Manager
 * 
 * Manages the PIN-based authentication state for the app.
 * Provides a React-friendly interface for PIN operations.
 * 
 * States:
 * - 'checking' - Determining if PIN is set up
 * - 'setup' - No PIN exists, user needs to create one
 * - 'locked' - PIN exists but not entered
 * - 'unlocked' - PIN verified, storage accessible
 * - 'error' - Something went wrong
 */

import { secureStorage } from './secure-storage';

// PIN state types
export type PinState = 'checking' | 'setup' | 'locked' | 'unlocked' | 'error';

export interface PinManagerState {
  state: PinState;
  error: string | null;
  attempts: number;
}

// Callback for state changes
type StateChangeCallback = (state: PinManagerState) => void;

// Manager state
let currentState: PinManagerState = {
  state: 'checking',
  error: null,
  attempts: 0,
};

const listeners: Set<StateChangeCallback> = new Set();

/**
 * Notify all listeners of state change
 */
function notifyListeners(): void {
  listeners.forEach((callback) => callback({ ...currentState }));
}

/**
 * Update state and notify listeners
 */
function setState(updates: Partial<PinManagerState>): void {
  currentState = { ...currentState, ...updates };
  notifyListeners();
}

/**
 * Subscribe to state changes
 * 
 * @param callback - Function to call when state changes
 * @returns Unsubscribe function
 */
export function subscribe(callback: StateChangeCallback): () => void {
  listeners.add(callback);
  // Immediately call with current state
  callback({ ...currentState });

  return () => {
    listeners.delete(callback);
  };
}

/**
 * Get current PIN manager state
 */
export function getState(): PinManagerState {
  return { ...currentState };
}

/**
 * Initialize the PIN manager
 * Call this on app startup to determine initial state
 * If already unlocked, preserves that state
 */
export async function initialize(): Promise<PinState> {
  // If already unlocked, don't reinitialize
  if (currentState.state === 'unlocked' && secureStorage.isUnlocked()) {
    return 'unlocked';
  }

  // If actively checking, return current state
  if (currentState.state !== 'checking' && currentState.state !== 'error') {
    // Check if we're still in a valid state
    if (secureStorage.isUnlocked()) {
      setState({ state: 'unlocked', error: null });
      return 'unlocked';
    }
  }

  setState({ state: 'checking', error: null });

  try {
    const pinExists = await secureStorage.isPinSetUp();

    if (pinExists) {
      // Check if already unlocked (storage key in memory)
      if (secureStorage.isUnlocked()) {
        setState({ state: 'unlocked', error: null });
        return 'unlocked';
      }
      setState({ state: 'locked' });
      return 'locked';
    } else {
      setState({ state: 'setup' });
      return 'setup';
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    setState({ state: 'error', error });
    return 'error';
  }
}

/**
 * Set up a new PIN
 * 
 * @param pin - The PIN to set (4-6 digits)
 * @param confirmPin - PIN confirmation (must match)
 * @returns true if successful
 */
export async function setupPin(
  pin: string,
  confirmPin: string
): Promise<boolean> {
  // Validate PIN format
  if (!/^\d{4,6}$/.test(pin)) {
    setState({ error: 'PIN must be 4-6 digits' });
    return false;
  }

  // Validate confirmation
  if (pin !== confirmPin) {
    setState({ error: 'PINs do not match' });
    return false;
  }

  try {
    await secureStorage.setupPin(pin);
    setState({ state: 'unlocked', error: null, attempts: 0 });
    return true;
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Failed to set up PIN';
    setState({ error });
    return false;
  }
}

/**
 * Attempt to unlock with a PIN
 * 
 * @param pin - The PIN to try
 * @returns true if successful
 */
export async function unlock(pin: string): Promise<boolean> {
  try {
    const success = await secureStorage.unlock(pin);

    if (success) {
      setState({ state: 'unlocked', error: null, attempts: 0 });
      return true;
    } else {
      const newAttempts = currentState.attempts + 1;
      setState({
        error: `Incorrect PIN. ${5 - newAttempts} attempts remaining.`,
        attempts: newAttempts,
      });
      return false;
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Failed to unlock';
    setState({ state: 'error', error });
    return false;
  }
}

/**
 * Lock the storage (require PIN again)
 */
export function lock(): void {
  secureStorage.lock();
  setState({ state: 'locked', error: null });
}

/**
 * Clear all data and reset PIN
 * WARNING: This is irreversible!
 */
export async function resetAll(): Promise<void> {
  await secureStorage.clearAll();
  setState({ state: 'setup', error: null, attempts: 0 });
}

/**
 * Check if storage is currently unlocked
 */
export function isUnlocked(): boolean {
  return currentState.state === 'unlocked' && secureStorage.isUnlocked();
}

/**
 * Validate PIN format
 */
export function validatePinFormat(pin: string): {
  valid: boolean;
  error: string | null;
} {
  if (!pin) {
    return { valid: false, error: 'PIN is required' };
  }
  if (!/^\d+$/.test(pin)) {
    return { valid: false, error: 'PIN must contain only digits' };
  }
  if (pin.length < 4) {
    return { valid: false, error: 'PIN must be at least 4 digits' };
  }
  if (pin.length > 6) {
    return { valid: false, error: 'PIN must be at most 6 digits' };
  }
  return { valid: true, error: null };
}

// Export the PIN manager interface
export const pinManager = {
  subscribe,
  getState,
  initialize,
  setupPin,
  unlock,
  lock,
  resetAll,
  isUnlocked,
  validatePinFormat,
};

export default pinManager;
