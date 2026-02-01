/**
 * Data Migration System
 * 
 * Handles version upgrades and ensures user data is preserved across updates.
 * This runs on app startup before any data is accessed.
 */

import { DATA_SCHEMA_VERSION, MIN_SUPPORTED_SCHEMA_VERSION, APP_CONFIG } from './app-config';

const SCHEMA_VERSION_KEY = 'life-lab-schema-version';
const LAST_APP_VERSION_KEY = 'life-lab-last-version';
const MIGRATION_LOG_KEY = 'life-lab-migration-log';

interface MigrationLog {
  timestamp: string;
  fromVersion: number;
  toVersion: number;
  appVersion: string;
  success: boolean;
  notes: string[];
}

/**
 * Get current stored schema version
 */
export function getStoredSchemaVersion(): number {
  const stored = localStorage.getItem(SCHEMA_VERSION_KEY);
  if (!stored) {
    // First run or pre-versioning data
    return 0;
  }
  return parseInt(stored, 10) || 0;
}

/**
 * Set schema version after successful migration
 */
function setSchemaVersion(version: number): void {
  localStorage.setItem(SCHEMA_VERSION_KEY, version.toString());
}

/**
 * Log migration for debugging
 */
function logMigration(log: MigrationLog): void {
  const logs: MigrationLog[] = JSON.parse(localStorage.getItem(MIGRATION_LOG_KEY) || '[]');
  logs.push(log);
  // Keep only last 10 migrations
  if (logs.length > 10) {
    logs.shift();
  }
  localStorage.setItem(MIGRATION_LOG_KEY, JSON.stringify(logs));
}

/**
 * Migration functions for each schema version
 * Add new migrations as the data schema evolves
 */
const migrations: Record<number, () => { success: boolean; notes: string[] }> = {
  // Migration to version 1: Initial schema versioning
  1: () => {
    const notes: string[] = [];
    
    try {
      // Check for existing data keys and ensure they're valid
      const dataKeys = [
        'life-lab-cycles',
        'life-lab-manual',
        'life-lab-experiments',
        'life-lab-protocols',
        'life-lab-insights',
        'life-lab-routines',
        'life-lab-contexts',
        'life-lab-medications',
        'life-lab-subscription',
        'life-lab-settings',
      ];
      
      let dataFound = false;
      for (const key of dataKeys) {
        const value = localStorage.getItem(key);
        if (value) {
          dataFound = true;
          // Validate JSON
          try {
            JSON.parse(value);
            notes.push(`Validated: ${key}`);
          } catch {
            notes.push(`Warning: ${key} contains invalid JSON, may need repair`);
          }
        }
      }
      
      if (!dataFound) {
        notes.push('Fresh installation detected');
      }
      
      return { success: true, notes };
    } catch (error) {
      notes.push(`Error during migration: ${error}`);
      return { success: false, notes };
    }
  },
};

/**
 * Run all pending migrations
 * Returns true if all migrations succeeded
 */
export function runMigrations(): boolean {
  const currentVersion = getStoredSchemaVersion();
  const targetVersion = DATA_SCHEMA_VERSION;
  
  // Store last app version for update detection
  const lastAppVersion = localStorage.getItem(LAST_APP_VERSION_KEY);
  localStorage.setItem(LAST_APP_VERSION_KEY, APP_CONFIG.version);
  
  // No migrations needed
  if (currentVersion >= targetVersion) {
    return true;
  }
  
  // Check if data is too old to migrate
  if (currentVersion > 0 && currentVersion < MIN_SUPPORTED_SCHEMA_VERSION) {
    console.error('Data schema version is too old to migrate');
    logMigration({
      timestamp: new Date().toISOString(),
      fromVersion: currentVersion,
      toVersion: targetVersion,
      appVersion: APP_CONFIG.version,
      success: false,
      notes: ['Schema version too old for migration'],
    });
    return false;
  }
  
  console.log(`Running migrations from v${currentVersion} to v${targetVersion}`);
  
  const allNotes: string[] = [];
  let allSuccess = true;
  
  // Run each migration in sequence
  for (let v = currentVersion + 1; v <= targetVersion; v++) {
    const migration = migrations[v];
    if (migration) {
      console.log(`Running migration to v${v}...`);
      const result = migration();
      allNotes.push(...result.notes.map(n => `[v${v}] ${n}`));
      if (!result.success) {
        allSuccess = false;
        break;
      }
    } else {
      allNotes.push(`[v${v}] No migration function defined, skipping`);
    }
  }
  
  // Log the migration
  logMigration({
    timestamp: new Date().toISOString(),
    fromVersion: currentVersion,
    toVersion: allSuccess ? targetVersion : currentVersion,
    appVersion: APP_CONFIG.version,
    success: allSuccess,
    notes: allNotes,
  });
  
  // Update schema version if successful
  if (allSuccess) {
    setSchemaVersion(targetVersion);
    console.log('All migrations completed successfully');
  } else {
    console.error('Migration failed');
  }
  
  return allSuccess;
}

/**
 * Get migration history for debugging
 */
export function getMigrationHistory(): MigrationLog[] {
  return JSON.parse(localStorage.getItem(MIGRATION_LOG_KEY) || '[]');
}

/**
 * Check if this is a fresh installation
 */
export function isFreshInstallation(): boolean {
  return getStoredSchemaVersion() === 0 && 
         !localStorage.getItem(LAST_APP_VERSION_KEY);
}

/**
 * Check if app was just updated
 */
export function wasJustUpdated(): boolean {
  const lastVersion = localStorage.getItem(LAST_APP_VERSION_KEY);
  return lastVersion !== null && lastVersion !== APP_CONFIG.version;
}

/**
 * Backup all user data to a JSON string
 * Useful for manual export before risky operations
 */
export function exportAllData(): string {
  const data: Record<string, any> = {};
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('life-lab-')) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key) || 'null');
      } catch {
        data[key] = localStorage.getItem(key);
      }
    }
  }
  
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    appVersion: APP_CONFIG.version,
    schemaVersion: DATA_SCHEMA_VERSION,
    data,
  }, null, 2);
}

/**
 * Restore data from a backup
 * Returns true if successful
 */
export function importAllData(jsonString: string): boolean {
  try {
    const backup = JSON.parse(jsonString);
    
    if (!backup.data || typeof backup.data !== 'object') {
      console.error('Invalid backup format');
      return false;
    }
    
    // Restore each key
    for (const [key, value] of Object.entries(backup.data)) {
      if (key.startsWith('life-lab-')) {
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      }
    }
    
    // Run migrations after import
    return runMigrations();
  } catch (error) {
    console.error('Failed to import data:', error);
    return false;
  }
}
