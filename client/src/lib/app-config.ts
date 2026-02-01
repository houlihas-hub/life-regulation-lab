/**
 * App Configuration for Store Distribution
 * 
 * This file contains version information, build metadata, and app store
 * configuration. Update these values before each release.
 */

export const APP_CONFIG = {
  // App Identity
  name: "Life Regulation Lab",
  subtitle: "ND-Friendly Self-Regulation Companion",
  bundleId: "com.liferegulationlab.app",
  
  // Version Information
  version: "1.0.0",
  buildNumber: 1,
  versionCode: 1, // Android version code (increment each release)
  
  // Release Information
  releaseDate: "2026-02-01",
  releaseNotes: [
    "Initial release",
    "TRACE → RESET → CLEAR regulation loop",
    "18 evidence-based protocols with step-by-step guidance",
    "Ultra-simple emergency screen mode",
    "Practitioner dashboard for collaborative coaching",
    "Full offline support - all data stays on your device",
  ],
  
  // Store Metadata
  description: `Life Regulation Lab is a private, local-only companion tool designed for neurodivergent-friendly self-regulation and collaborative self-coaching. 

It helps you understand your patterns, build personalized strategies, and navigate daily life with greater ease. All your data stays on your device - no accounts, no cloud sync, no tracking.

Key Features:
• TRACE → RESET → CLEAR cycle logging for self-awareness
• Operating Manual Builder to document what works for you
• 18 research-backed regulation protocols
• Emergency support with grounding scripts
• Practitioner mode for coaching support
• Beautiful, calm interface designed for sensitive nervous systems`,

  shortDescription: "Private self-regulation companion for neurodivergent minds. All data stays on your device.",
  
  keywords: [
    "ADHD",
    "neurodivergent",
    "self-regulation",
    "mental health",
    "wellness",
    "mindfulness",
    "anxiety",
    "coaching",
    "self-care",
    "nervous system",
  ],
  
  // Privacy & Compliance
  privacy: {
    collectsData: false,
    requiresLogin: false,
    usesCloudStorage: false,
    hasAnalytics: false,
    hasAdvertising: false,
    sharesData: false,
    localStorageOnly: true,
  },
  
  // Support Information
  supportEmail: "support@liferegulationlab.com",
  websiteUrl: "https://liferegulationlab.com",
  privacyPolicyUrl: "https://liferegulationlab.com/privacy",
  termsOfServiceUrl: "https://liferegulationlab.com/terms",
  
  // Content Rating
  contentRating: {
    ageRating: "4+",
    containsMedicalInfo: true,
    disclaimer: "This app is a self-coaching tool and does not provide medical advice, diagnosis, or treatment.",
  },
  
  // Categories
  categories: {
    primary: "Health & Fitness",
    secondary: "Lifestyle",
  },
};

/**
 * Subscription tier configuration for store purchases
 * This prepares the app to receive subscription status from app stores
 */
export const STORE_SUBSCRIPTION_PRODUCTS = {
  // Monthly subscriptions
  monthlyCore: {
    productId: "com.liferegulationlab.core.monthly",
    tier: "core" as const,
    period: "monthly" as const,
    displayPrice: "$4.99/month",
  },
  monthlyPremium: {
    productId: "com.liferegulationlab.premium.monthly",
    tier: "premium" as const,
    period: "monthly" as const,
    displayPrice: "$9.99/month",
  },
  monthlyPractitioner: {
    productId: "com.liferegulationlab.practitioner.monthly",
    tier: "practitioner" as const,
    period: "monthly" as const,
    displayPrice: "$19.99/month",
  },
  
  // Yearly subscriptions (discounted)
  yearlyCore: {
    productId: "com.liferegulationlab.core.yearly",
    tier: "core" as const,
    period: "yearly" as const,
    displayPrice: "$39.99/year",
    savings: "Save 33%",
  },
  yearlyPremium: {
    productId: "com.liferegulationlab.premium.yearly",
    tier: "premium" as const,
    period: "yearly" as const,
    displayPrice: "$79.99/year",
    savings: "Save 33%",
  },
  yearlyPractitioner: {
    productId: "com.liferegulationlab.practitioner.yearly",
    tier: "practitioner" as const,
    period: "yearly" as const,
    displayPrice: "$159.99/year",
    savings: "Save 33%",
  },
};

/**
 * Store subscription status interface
 * This is what the app receives from the native store layer
 */
export interface StoreSubscriptionStatus {
  isSubscribed: boolean;
  tier: "free" | "core" | "premium" | "practitioner";
  productId: string | null;
  expirationDate: string | null;
  isInTrialPeriod: boolean;
  isInGracePeriod: boolean;
  willRenew: boolean;
  purchaseDate: string | null;
}

/**
 * Default subscription status (free tier)
 */
export const DEFAULT_SUBSCRIPTION_STATUS: StoreSubscriptionStatus = {
  isSubscribed: false,
  tier: "free",
  productId: null,
  expirationDate: null,
  isInTrialPeriod: false,
  isInGracePeriod: false,
  willRenew: false,
  purchaseDate: null,
};

/**
 * Data migration version tracking
 * Increment this when making breaking changes to localStorage schema
 */
export const DATA_SCHEMA_VERSION = 1;

/**
 * Minimum supported data schema version
 * Older versions will trigger a migration
 */
export const MIN_SUPPORTED_SCHEMA_VERSION = 1;

/**
 * Get full version string for display
 */
export function getVersionString(): string {
  return `v${APP_CONFIG.version} (${APP_CONFIG.buildNumber})`;
}

/**
 * Check if app is running in a native container (Capacitor/React Native)
 */
export function isNativeApp(): boolean {
  // This will be true when running in Capacitor or React Native
  return typeof (window as any).Capacitor !== 'undefined' || 
         typeof (window as any).ReactNativeWebView !== 'undefined';
}

/**
 * Get platform identifier
 */
export function getPlatform(): "ios" | "android" | "web" {
  if (typeof (window as any).Capacitor !== 'undefined') {
    const platform = (window as any).Capacitor.getPlatform?.();
    if (platform === 'ios') return 'ios';
    if (platform === 'android') return 'android';
  }
  return 'web';
}
