/**
 * Secure Storage Service
 * 
 * IndexedDB-based storage with PIN-derived encryption.
 * Provides the same interface as localStorage but with:
 * - Encrypted data at rest
 * - Async operations
 * - Larger storage capacity
 * 
 * Usage:
 * 1. Initialize with PIN: await secureStorage.unlock(pin)
 * 2. Use get/set/delete methods
 * 3. Lock when done: secureStorage.lock()
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  deriveKeyFromPin,
  encryptJSON,
  decryptJSON,
  generateSalt,
  getSaltFromEncrypted,
  createPinVerificationToken,
  verifyPin,
  type EncryptedData,
} from './crypto';

// Database schema
interface SecureStorageDB extends DBSchema {
  // Encrypted key-value storage
  data: {
    key: string;
    value: EncryptedData;
  };
  // Metadata (unencrypted)
  meta: {
    key: string;
    value: unknown;
  };
}

// Storage state
interface StorageState {
  isUnlocked: boolean;
  key: CryptoKey | null;
  salt: Uint8Array | null;
  db: IDBPDatabase<SecureStorageDB> | null;
}

// Constants
const DB_NAME = 'life-regulation-lab-secure';
const DB_VERSION = 1;
const PIN_VERIFICATION_KEY = '__pin_verification__';
const SALT_META_KEY = '__encryption_salt__';
const MIGRATION_COMPLETE_KEY = '__migration_complete__';
const BIOMETRIC_CREDENTIAL_KEY = '__biometric_credential__';

// Singleton state
const state: StorageState = {
  isUnlocked: false,
  key: null,
  salt: null,
  db: null,
};

/**
 * Open the IndexedDB database
 */
async function openDatabase(): Promise<IDBPDatabase<SecureStorageDB>> {
  if (state.db) return state.db;

  state.db = await openDB<SecureStorageDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create object stores if they don't exist
      if (!db.objectStoreNames.contains('data')) {
        db.createObjectStore('data');
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta');
      }
    },
  });

  return state.db;
}

/**
 * Check if a PIN has been set up
 */
export async function isPinSetUp(): Promise<boolean> {
  const db = await openDatabase();
  const verification = await db.get('data', PIN_VERIFICATION_KEY);
  return verification !== undefined;
}

/**
 * Check if storage is currently unlocked
 */
export function isUnlocked(): boolean {
  return state.isUnlocked && state.key !== null;
}

/**
 * Set up a new PIN (first time only)
 * 
 * @param pin - The PIN to set (4-6 digits)
 * @returns true if setup successful
 */
export async function setupPin(pin: string): Promise<boolean> {
  // Validate PIN format
  if (!/^\d{4,6}$/.test(pin)) {
    throw new Error('PIN must be 4-6 digits');
  }

  const db = await openDatabase();

  // Check if PIN already exists
  const existingPin = await db.get('data', PIN_VERIFICATION_KEY);
  if (existingPin) {
    throw new Error('PIN already set up. Use changePin() to change it.');
  }

  // Generate new salt
  const salt = generateSalt();

  // Store salt in metadata (unencrypted, needed for key derivation)
  await db.put('meta', Array.from(salt), SALT_META_KEY);

  // Create and store verification token
  const verificationToken = await createPinVerificationToken(pin, salt);
  await db.put('data', verificationToken, PIN_VERIFICATION_KEY);

  // Derive key and unlock
  const key = await deriveKeyFromPin(pin, salt);
  state.key = key;
  state.salt = salt;
  state.isUnlocked = true;

  return true;
}

/**
 * Unlock storage with PIN
 * 
 * @param pin - The user's PIN
 * @returns true if unlocked successfully, false if wrong PIN
 */
export async function unlock(pin: string): Promise<boolean> {
  const db = await openDatabase();

  // Get verification token
  const verification = await db.get('data', PIN_VERIFICATION_KEY);
  if (!verification) {
    throw new Error('No PIN set up. Use setupPin() first.');
  }

  // Get salt from metadata
  const saltArray = await db.get('meta', SALT_META_KEY) as number[] | undefined;
  if (!saltArray) {
    throw new Error('Salt not found. Storage may be corrupted.');
  }
  const salt = new Uint8Array(saltArray);

  // Verify PIN
  const isValid = await verifyPin(pin, verification);
  if (!isValid) {
    return false;
  }

  // Derive key and unlock
  const key = await deriveKeyFromPin(pin, salt);
  state.key = key;
  state.salt = salt;
  state.isUnlocked = true;

  return true;
}

/**
 * Lock storage (clear key from memory)
 */
export function lock(): void {
  state.key = null;
  state.salt = null;
  state.isUnlocked = false;
}

/**
 * Get a value from secure storage
 * 
 * @param key - Storage key
 * @returns Decrypted value or null if not found
 */
export async function get<T>(key: string): Promise<T | null> {
  if (!state.isUnlocked || !state.key) {
    throw new Error('Storage is locked. Call unlock() first.');
  }

  const db = await openDatabase();
  const encrypted = await db.get('data', key);

  if (!encrypted) {
    return null;
  }

  try {
    return await decryptJSON<T>(encrypted, state.key);
  } catch {
    console.error(`Failed to decrypt key: ${key}`);
    return null;
  }
}

/**
 * Set a value in secure storage
 * 
 * @param key - Storage key
 * @param value - Value to store (will be encrypted)
 */
export async function set<T>(key: string, value: T): Promise<void> {
  if (!state.isUnlocked || !state.key || !state.salt) {
    throw new Error('Storage is locked. Call unlock() first.');
  }

  const db = await openDatabase();
  const encrypted = await encryptJSON(value, state.key, state.salt);
  await db.put('data', encrypted, key);
}

/**
 * Delete a value from secure storage
 * 
 * @param key - Storage key to delete
 */
export async function remove(key: string): Promise<void> {
  if (!state.isUnlocked) {
    throw new Error('Storage is locked. Call unlock() first.');
  }

  const db = await openDatabase();
  await db.delete('data', key);
}

/**
 * List all keys in secure storage
 * 
 * @returns Array of storage keys (excluding internal keys)
 */
export async function listKeys(): Promise<string[]> {
  if (!state.isUnlocked) {
    throw new Error('Storage is locked. Call unlock() first.');
  }

  const db = await openDatabase();
  const allKeys = await db.getAllKeys('data');

  // Filter out internal keys
  return allKeys.filter(
    (key) => !key.startsWith('__') || !key.endsWith('__')
  );
}

/**
 * Clear all data from secure storage
 * WARNING: This will delete all encrypted data!
 */
export async function clearAll(): Promise<void> {
  const db = await openDatabase();
  await db.clear('data');
  await db.clear('meta');
  lock();
}

/**
 * Check if migration from localStorage is complete
 */
export async function isMigrationComplete(): Promise<boolean> {
  const db = await openDatabase();
  const complete = await db.get('meta', MIGRATION_COMPLETE_KEY);
  return complete === true;
}

/**
 * Mark migration as complete
 */
export async function markMigrationComplete(): Promise<void> {
  const db = await openDatabase();
  await db.put('meta', true, MIGRATION_COMPLETE_KEY);
}

/**
 * Get the current encryption salt (for migration)
 */
export function getCurrentSalt(): Uint8Array | null {
  return state.salt;
}

/**
 * Get the current encryption key (for migration)
 */
export function getCurrentKey(): CryptoKey | null {
  return state.key;
}

// ============================================================================
// BIOMETRIC CREDENTIAL STORAGE
// ============================================================================

/**
 * Biometric credential structure (imported from webauthn.ts)
 * Stored in metadata (unencrypted) since it's needed before unlock
 */
interface StoredBiometricCredential {
  credentialId: string;
  encryptedPin: string;
  biometricSecret: string;
  createdAt: number;
}

/**
 * Store biometric credential for later authentication
 * This is stored in metadata (not encrypted) because we need it BEFORE unlock
 * 
 * Security: The credential only allows authentication, not data access.
 * The encryptedPin requires the biometricSecret to decrypt, and WebAuthn
 * authentication is required before we use the secret.
 * 
 * @param credential - Biometric credential from WebAuthn registration
 */
export async function storeBiometricCredential(
  credential: StoredBiometricCredential
): Promise<void> {
  const db = await openDatabase();
  await db.put('meta', credential, BIOMETRIC_CREDENTIAL_KEY);
  console.log('[SecureStorage] Biometric credential stored');
}

/**
 * Retrieve stored biometric credential
 * Returns null if no biometric credential is stored
 */
export async function getBiometricCredential(): Promise<StoredBiometricCredential | null> {
  const db = await openDatabase();
  const credential = await db.get('meta', BIOMETRIC_CREDENTIAL_KEY) as StoredBiometricCredential | undefined;
  return credential || null;
}

/**
 * Check if biometric authentication is enabled
 */
export async function isBiometricEnabled(): Promise<boolean> {
  const credential = await getBiometricCredential();
  return credential !== null;
}

/**
 * Remove biometric credential (disable biometrics)
 */
export async function removeBiometricCredential(): Promise<void> {
  const db = await openDatabase();
  await db.delete('meta', BIOMETRIC_CREDENTIAL_KEY);
  console.log('[SecureStorage] Biometric credential removed');
}

// Export the secure storage interface
export const secureStorage = {
  isPinSetUp,
  isUnlocked,
  setupPin,
  unlock,
  lock,
  get,
  set,
  remove,
  listKeys,
  clearAll,
  isMigrationComplete,
  markMigrationComplete,
  getCurrentSalt,
  getCurrentKey,
  // Biometric authentication
  storeBiometricCredential,
  getBiometricCredential,
  isBiometricEnabled,
  removeBiometricCredential,
};

export default secureStorage;
