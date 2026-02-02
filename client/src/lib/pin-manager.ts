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
import { 
  isWebAuthnAvailable, 
  registerBiometricCredential, 
  authenticateWithBiometrics,
  type BiometricCredential 
} from './webauthn';

// PIN state types
export type PinState = 'checking' | 'setup' | 'locked' | 'unlocked' | 'error' | 'recovery';

export interface PinManagerState {
  state: PinState;
  error: string | null;
  attempts: number;
  // Biometric state - centralized for all consumers
  biometricAvailable: boolean;
  biometricEnabled: boolean;
}

// Key to detect if app was previously set up (stored in localStorage as fallback)
const APP_INITIALIZED_KEY = 'life-lab-app-initialized';

// Callback for state changes
type StateChangeCallback = (state: PinManagerState) => void;

// Manager state
let currentState: PinManagerState = {
  state: 'checking',
  error: null,
  attempts: 0,
  biometricAvailable: false,
  biometricEnabled: false,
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
    // Still check biometric state in case it changed
    await refreshBiometricState();
    return 'unlocked';
  }

  // If actively checking, return current state
  if (currentState.state !== 'checking' && currentState.state !== 'error') {
    // Check if we're still in a valid state
    if (secureStorage.isUnlocked()) {
      await refreshBiometricState();
      setState({ state: 'unlocked', error: null });
      return 'unlocked';
    }
  }

  setState({ state: 'checking', error: null });

  try {
    // Check biometric availability and enabled state
    await refreshBiometricState();

    const pinExists = await secureStorage.isPinSetUp();
    const wasInitialized = localStorage.getItem(APP_INITIALIZED_KEY) === 'true';

    if (pinExists) {
      // Check if already unlocked (storage key in memory)
      if (secureStorage.isUnlocked()) {
        setState({ state: 'unlocked', error: null });
        return 'unlocked';
      }
      setState({ state: 'locked' });
      return 'locked';
    } else {
      // IndexedDB is empty - check if it was previously set up
      if (wasInitialized) {
        // IndexedDB was wiped unexpectedly - show recovery screen
        setState({ state: 'recovery', error: null });
        return 'recovery';
      }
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
 * Refresh biometric availability and enabled state
 * Called during initialize and after enable/disable
 * Handles errors gracefully to avoid blocking initialize
 */
async function refreshBiometricState(): Promise<void> {
  try {
    const [available, enabled] = await Promise.all([
      isWebAuthnAvailable(),
      secureStorage.isBiometricEnabled(),
    ]);
    setState({ biometricAvailable: available, biometricEnabled: enabled });
  } catch (err) {
    console.warn('[PinManager] Failed to refresh biometric state:', err);
    // Default to unavailable on error - don't block app initialization
    setState({ biometricAvailable: false, biometricEnabled: false });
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
    // Mark app as initialized in localStorage (survives IndexedDB wipes)
    localStorage.setItem(APP_INITIALIZED_KEY, 'true');
    setState({ state: 'unlocked', error: null, attempts: 0 });
    return true;
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Failed to set up PIN';
    setState({ error });
    return false;
  }
}

/**
 * Proceed from recovery to fresh setup
 * Called when user chooses to start fresh after IndexedDB wipe
 */
export function proceedToSetup(): void {
  // Clear the initialized marker since we're starting fresh
  localStorage.removeItem(APP_INITIALIZED_KEY);
  setState({ state: 'setup', error: null, attempts: 0 });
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
      // Ensure marker is set (handles existing installs without the marker)
      localStorage.setItem(APP_INITIALIZED_KEY, 'true');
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

// ============================================================================
// BIOMETRIC AUTHENTICATION
// ============================================================================

/**
 * Check if biometric authentication is available on this device
 * Returns true if WebAuthn platform authenticator is available
 */
export async function isBiometricAvailable(): Promise<boolean> {
  return isWebAuthnAvailable();
}

/**
 * Check if biometric authentication is currently enabled
 * Returns true if a biometric credential is stored
 */
export async function isBiometricEnabled(): Promise<boolean> {
  return secureStorage.isBiometricEnabled();
}

/**
 * Enable biometric authentication
 * Must be called AFTER the user has unlocked with their PIN
 * 
 * @param currentPin - The user's current PIN (needed to encrypt for biometric unlock)
 * @returns true if biometrics were successfully enabled
 */
export async function enableBiometrics(currentPin: string): Promise<boolean> {
  // Step 1: Verify we're unlocked (user has already entered PIN)
  if (!isUnlocked()) {
    setState({ error: 'Must be unlocked to enable biometrics' });
    return false;
  }

  // Step 2: Check if biometrics are available
  const available = await isWebAuthnAvailable();
  if (!available) {
    setState({ error: 'Biometrics not available on this device' });
    return false;
  }

  // Step 3: Register WebAuthn credential
  const credential = await registerBiometricCredential(currentPin);
  if (!credential) {
    setState({ error: 'Failed to enable biometrics. Please try again.' });
    return false;
  }

  // Step 4: Store the credential for later authentication
  await secureStorage.storeBiometricCredential(credential);
  
  // Step 5: Update centralized state so all consumers know biometrics is enabled
  setState({ biometricEnabled: true });
  console.log('[PinManager] Biometrics enabled successfully');
  
  return true;
}

/**
 * Disable biometric authentication
 */
export async function disableBiometrics(): Promise<void> {
  await secureStorage.removeBiometricCredential();
  // Update centralized state so all consumers know biometrics is disabled
  setState({ biometricEnabled: false });
  console.log('[PinManager] Biometrics disabled');
}

/**
 * Attempt to unlock using biometric authentication
 * Falls back to requiring PIN if biometrics fail
 * 
 * @returns true if unlocked successfully with biometrics
 */
export async function unlockWithBiometrics(): Promise<boolean> {
  // Step 1: Get stored biometric credential
  const credential = await secureStorage.getBiometricCredential();
  if (!credential) {
    console.log('[PinManager] No biometric credential stored');
    return false;
  }

  // Step 2: Attempt biometric authentication
  const result = await authenticateWithBiometrics(credential as BiometricCredential);
  if (!result.success || !result.pin) {
    console.log('[PinManager] Biometric authentication failed:', result.error);
    // Don't set error state - let user fall back to PIN
    return false;
  }

  // Step 3: Use the decrypted PIN to unlock storage
  const unlocked = await secureStorage.unlock(result.pin);
  if (unlocked) {
    setState({ state: 'unlocked', error: null, attempts: 0 });
    console.log('[PinManager] Unlocked with biometrics');
    return true;
  } else {
    // PIN from biometrics didn't work - credential may be stale
    console.error('[PinManager] Biometric PIN failed to unlock - removing stale credential');
    await secureStorage.removeBiometricCredential();
    // Update state so all consumers know biometrics is no longer enabled
    setState({ biometricEnabled: false, error: 'Biometric data was outdated. Please use your PIN.' });
    return false;
  }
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
  proceedToSetup,
  // Biometric authentication
  isBiometricAvailable,
  isBiometricEnabled,
  enableBiometrics,
  disableBiometrics,
  unlockWithBiometrics,
};

export default pinManager;
