import { nanoid } from "nanoid";

export const APP_VERSION = "30.0.0";
export const STORAGE_VERSION = 2;

interface StorageMetadata {
  appVersion: string;
  storageVersion: number;
  lastMigration: string;
  dataChecksum?: string;
}

const METADATA_KEY = "life-lab-metadata";

export function getStorageMetadata(): StorageMetadata {
  try {
    const stored = localStorage.getItem(METADATA_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn("Failed to read storage metadata", e);
  }
  return {
    appVersion: APP_VERSION,
    storageVersion: STORAGE_VERSION,
    lastMigration: new Date().toISOString(),
  };
}

export function saveStorageMetadata(metadata: Partial<StorageMetadata>): void {
  try {
    const current = getStorageMetadata();
    const updated = { ...current, ...metadata };
    localStorage.setItem(METADATA_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save storage metadata", e);
  }
}

export function safeGetItem<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return fallback;
    const parsed = JSON.parse(item);
    return parsed ?? fallback;
  } catch (e) {
    console.warn(`Failed to read ${key} from localStorage`, e);
    return fallback;
  }
}

export function safeSetItem(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error(`Failed to write ${key} to localStorage`, e);
    if (e instanceof DOMException && e.name === "QuotaExceededError") {
      console.error("Storage quota exceeded");
    }
    return false;
  }
}

export function getStorageUsage(): { used: number; available: number; percent: number } {
  try {
    let totalSize = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalSize += localStorage.getItem(key)?.length || 0;
      }
    }
    const usedMB = (totalSize * 2) / (1024 * 1024);
    const availableMB = 5;
    return {
      used: usedMB,
      available: availableMB,
      percent: (usedMB / availableMB) * 100,
    };
  } catch (e) {
    return { used: 0, available: 5, percent: 0 };
  }
}

export function exportAllData(): string {
  const data: Record<string, unknown> = {};
  const prefix = "life-lab-";
  
  for (const key in localStorage) {
    if (key.startsWith(prefix)) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key) || "null");
      } catch {
        data[key] = localStorage.getItem(key);
      }
    }
  }
  
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    storageVersion: STORAGE_VERSION,
    data,
  }, null, 2);
}

export function importData(jsonString: string): { success: boolean; error?: string; imported?: number } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed.data || typeof parsed.data !== "object") {
      return { success: false, error: "Invalid export format" };
    }
    
    let importedCount = 0;
    for (const [key, value] of Object.entries(parsed.data)) {
      if (key.startsWith("life-lab-")) {
        localStorage.setItem(key, JSON.stringify(value));
        importedCount++;
      }
    }
    
    saveStorageMetadata({ lastMigration: new Date().toISOString() });
    return { success: true, imported: importedCount };
  } catch (e) {
    return { success: false, error: "Failed to parse import data" };
  }
}

export function clearAllData(): void {
  const keysToRemove: string[] = [];
  for (const key in localStorage) {
    if (key.startsWith("life-lab-")) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));
}

export function generateId(): string {
  return nanoid();
}

export function validateStorageIntegrity(): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const requiredKeys = [
    "life-lab-manual",
    "life-lab-cycles",
    "life-lab-experiments",
    "life-lab-protocols",
  ];
  
  for (const key of requiredKeys) {
    const item = localStorage.getItem(key);
    if (item) {
      try {
        JSON.parse(item);
      } catch {
        issues.push(`Corrupted data in ${key}`);
      }
    }
  }
  
  return { valid: issues.length === 0, issues };
}

export function migrateStorageIfNeeded(): void {
  const metadata = getStorageMetadata();
  
  if (metadata.storageVersion < STORAGE_VERSION) {
    console.log(`Migrating storage from v${metadata.storageVersion} to v${STORAGE_VERSION}`);
    
    saveStorageMetadata({
      appVersion: APP_VERSION,
      storageVersion: STORAGE_VERSION,
      lastMigration: new Date().toISOString(),
    });
  }
}
