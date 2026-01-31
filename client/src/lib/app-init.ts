import { migrateStorageIfNeeded, validateStorageIntegrity, APP_VERSION } from "./storage-utils";

let initialized = false;

export interface InitResult {
  success: boolean;
  version: string;
  storageValid: boolean;
  issues: string[];
}

export function initializeApp(): InitResult {
  if (initialized) {
    return { success: true, version: APP_VERSION, storageValid: true, issues: [] };
  }

  console.log(`Initializing Life Regulation Lab v${APP_VERSION}`);

  try {
    migrateStorageIfNeeded();
  } catch (e) {
    console.error("Storage migration failed:", e);
  }

  const integrity = validateStorageIntegrity();
  if (!integrity.valid) {
    console.warn("Storage integrity issues:", integrity.issues);
  }

  initialized = true;

  return {
    success: true,
    version: APP_VERSION,
    storageValid: integrity.valid,
    issues: integrity.issues,
  };
}

export function getAppVersion(): string {
  return APP_VERSION;
}

export function isAppInitialized(): boolean {
  return initialized;
}

export interface FutureFeatureFlags {
  packMarketplace: boolean;
  cloudSync: boolean;
  collaboration: boolean;
  aiAssistant: boolean;
  advancedAnalytics: boolean;
}

export function getFeatureFlags(): FutureFeatureFlags {
  return {
    packMarketplace: false,
    cloudSync: false,
    collaboration: false,
    aiAssistant: false,
    advancedAnalytics: false,
  };
}

export type PluginHook = (context: unknown) => void;

const pluginRegistry: Map<string, PluginHook[]> = new Map();

export function registerPlugin(hookName: string, callback: PluginHook): void {
  if (!pluginRegistry.has(hookName)) {
    pluginRegistry.set(hookName, []);
  }
  pluginRegistry.get(hookName)!.push(callback);
}

export function executePlugins(hookName: string, context: unknown): void {
  const hooks = pluginRegistry.get(hookName);
  if (hooks) {
    hooks.forEach(hook => {
      try {
        hook(context);
      } catch (e) {
        console.error(`Plugin error in ${hookName}:`, e);
      }
    });
  }
}

export const EXTENSION_POINTS = {
  BEFORE_CYCLE_SAVE: "beforeCycleSave",
  AFTER_CYCLE_SAVE: "afterCycleSave",
  BEFORE_MANUAL_UPDATE: "beforeManualUpdate",
  AFTER_MANUAL_UPDATE: "afterManualUpdate",
  ON_PATTERN_DETECTED: "onPatternDetected",
  ON_INSIGHT_GENERATED: "onInsightGenerated",
  ON_PROTOCOL_USED: "onProtocolUsed",
  ON_EXPERIMENT_COMPLETE: "onExperimentComplete",
} as const;
