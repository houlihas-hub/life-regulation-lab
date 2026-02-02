/**
 * Migration Service
 * 
 * Handles one-time migration from localStorage to encrypted IndexedDB.
 * 
 * Migration Process:
 * 1. Check if migration has already run
 * 2. Read all localStorage data
 * 3. After PIN is set up, encrypt and save to IndexedDB
 * 4. Delete localStorage entries
 * 5. Mark migration as complete
 * 
 * Safety:
 * - Only runs once per installation
 * - Preserves all existing data
 * - Fails gracefully if no data exists
 */

import { secureStorage } from './secure-storage';

// Keys that should not be migrated (internal/system keys)
// These remain in localStorage for pre-login theming and system use
const EXCLUDED_KEYS = [
  'debug',
  'theme',
  'life-lab-theme',              // Theme for pre-login styling
  'life-lab-preferences',        // Preferences for pre-login styling  
  'life-lab-password',           // Legacy password (deprecated)
  'life-lab-password-enabled',   // Legacy password flag (deprecated)
  'ally-supports-cache',         // Browser extension data
];

// Keys that start with these prefixes should be excluded
const EXCLUDED_PREFIXES = [
  '__',     // Internal keys
  'debug-',
  'replit-',
];

export interface MigrationResult {
  success: boolean;
  migratedKeys: string[];
  failedKeys: string[];
  skippedKeys: string[];
  error: string | null;
}

/**
 * Check if there's localStorage data to migrate
 */
export function hasDataToMigrate(): boolean {
  if (typeof localStorage === 'undefined') return false;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && shouldMigrate(key)) {
      return true;
    }
  }
  return false;
}

/**
 * Determine if a key should be migrated
 */
function shouldMigrate(key: string): boolean {
  // Check excluded keys
  if (EXCLUDED_KEYS.includes(key)) {
    return false;
  }

  // Check excluded prefixes
  for (const prefix of EXCLUDED_PREFIXES) {
    if (key.startsWith(prefix)) {
      return false;
    }
  }

  return true;
}

/**
 * Get all localStorage keys that should be migrated
 */
export function getKeysToMigrate(): string[] {
  if (typeof localStorage === 'undefined') return [];

  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && shouldMigrate(key)) {
      keys.push(key);
    }
  }
  return keys;
}

/**
 * Run the migration from localStorage to secure IndexedDB
 * 
 * IMPORTANT: Must be called AFTER the PIN is set up and storage is unlocked
 * 
 * @returns Migration result with details
 */
export async function runMigration(): Promise<MigrationResult> {
  const result: MigrationResult = {
    success: false,
    migratedKeys: [],
    failedKeys: [],
    skippedKeys: [],
    error: null,
  };

  try {
    // Check if already migrated
    const alreadyMigrated = await secureStorage.isMigrationComplete();
    if (alreadyMigrated) {
      result.success = true;
      result.skippedKeys = ['Migration already complete'];
      return result;
    }

    // Check if storage is unlocked
    if (!secureStorage.isUnlocked()) {
      result.error = 'Storage must be unlocked before migration';
      return result;
    }

    // Get all keys to migrate
    const keysToMigrate = getKeysToMigrate();

    if (keysToMigrate.length === 0) {
      // No data to migrate, just mark complete
      await secureStorage.markMigrationComplete();
      result.success = true;
      return result;
    }

    console.log(`[Migration] Starting migration of ${keysToMigrate.length} keys`);

    // Migrate each key
    for (const key of keysToMigrate) {
      try {
        const rawValue = localStorage.getItem(key);
        if (rawValue === null) {
          result.skippedKeys.push(key);
          continue;
        }

        // Parse JSON if possible, otherwise store as string
        let value: unknown;
        try {
          value = JSON.parse(rawValue);
        } catch {
          // Not JSON, store as raw string
          value = rawValue;
        }

        // Save to encrypted storage
        await secureStorage.set(key, value);
        result.migratedKeys.push(key);

        console.log(`[Migration] Migrated: ${key}`);
      } catch (err) {
        console.error(`[Migration] Failed to migrate key: ${key}`, err);
        result.failedKeys.push(key);
      }
    }

    // Only clear localStorage and mark complete if no failures
    if (result.failedKeys.length === 0) {
      // Remove migrated keys from localStorage
      for (const key of result.migratedKeys) {
        try {
          localStorage.removeItem(key);
        } catch (err) {
          console.warn(`[Migration] Could not remove localStorage key: ${key}`, err);
        }
      }

      // Mark migration as complete
      await secureStorage.markMigrationComplete();
      result.success = true;

      console.log(`[Migration] Complete. Migrated ${result.migratedKeys.length} keys.`);
    } else {
      result.error = `Failed to migrate ${result.failedKeys.length} keys`;
      console.error(`[Migration] Partial failure. Failed keys:`, result.failedKeys);
    }

    return result;
  } catch (err) {
    result.error = err instanceof Error ? err.message : 'Unknown migration error';
    console.error('[Migration] Error:', err);
    return result;
  }
}

/**
 * Get migration status info
 */
export async function getMigrationStatus(): Promise<{
  complete: boolean;
  pendingKeys: number;
}> {
  const complete = await secureStorage.isMigrationComplete();
  const pendingKeys = getKeysToMigrate().length;

  return { complete, pendingKeys };
}

// Export migration interface
export const migration = {
  hasDataToMigrate,
  getKeysToMigrate,
  runMigration,
  getMigrationStatus,
};

export default migration;
