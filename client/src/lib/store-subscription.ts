/**
 * Store Subscription Bridge
 * 
 * This module prepares the app to receive subscription status from app stores
 * (Apple App Store / Google Play Store). It does not implement the actual
 * purchase logic - that will be handled by the native layer (Capacitor/React Native).
 * 
 * The native layer will call these functions to update subscription status,
 * which the app then uses to gate features.
 */

import { 
  StoreSubscriptionStatus, 
  DEFAULT_SUBSCRIPTION_STATUS,
  STORE_SUBSCRIPTION_PRODUCTS,
} from './app-config';

const STORE_SUB_STATUS_KEY = 'life-lab-store-subscription';
const STORE_SUB_CACHE_KEY = 'life-lab-store-sub-cache';

// Event listeners for subscription changes
type SubscriptionChangeListener = (status: StoreSubscriptionStatus) => void;
const listeners: Set<SubscriptionChangeListener> = new Set();

/**
 * Get current store subscription status from local cache
 */
export function getStoreSubscriptionStatus(): StoreSubscriptionStatus {
  try {
    const stored = localStorage.getItem(STORE_SUB_STATUS_KEY);
    if (stored) {
      const status = JSON.parse(stored) as StoreSubscriptionStatus;
      
      // Check if subscription has expired
      if (status.expirationDate) {
        const expirationDate = new Date(status.expirationDate);
        const now = new Date();
        
        if (expirationDate < now && !status.isInGracePeriod) {
          // Subscription expired, but keep cached until store confirms
          // This allows offline access to continue during grace period
          return {
            ...status,
            willRenew: false,
          };
        }
      }
      
      return status;
    }
  } catch (error) {
    console.error('Error reading store subscription status:', error);
  }
  
  return DEFAULT_SUBSCRIPTION_STATUS;
}

/**
 * Update store subscription status
 * Called by native layer when store confirms subscription state
 */
export function updateStoreSubscriptionStatus(status: StoreSubscriptionStatus): void {
  try {
    // Validate the status object
    if (!status || typeof status.tier === 'undefined') {
      console.error('Invalid subscription status received');
      return;
    }
    
    // Store the new status
    localStorage.setItem(STORE_SUB_STATUS_KEY, JSON.stringify(status));
    
    // Cache timestamp for offline access
    localStorage.setItem(STORE_SUB_CACHE_KEY, new Date().toISOString());
    
    // Notify listeners
    listeners.forEach(listener => {
      try {
        listener(status);
      } catch (error) {
        console.error('Error in subscription listener:', error);
      }
    });
  } catch (error) {
    console.error('Error updating store subscription status:', error);
  }
}

/**
 * Subscribe to subscription status changes
 */
export function onSubscriptionChange(listener: SubscriptionChangeListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Check if user has active subscription to specific tier or higher
 */
export function hasActiveTier(requiredTier: "free" | "core" | "premium" | "practitioner"): boolean {
  const status = getStoreSubscriptionStatus();
  
  if (requiredTier === 'free') return true;
  
  if (!status.isSubscribed) return false;
  
  const tierOrder = ['free', 'core', 'premium', 'practitioner'];
  const currentIndex = tierOrder.indexOf(status.tier);
  const requiredIndex = tierOrder.indexOf(requiredTier);
  
  return currentIndex >= requiredIndex;
}

/**
 * Handle subscription expiration gracefully
 * Called when store indicates subscription is no longer active
 */
export function handleSubscriptionExpired(): void {
  const currentStatus = getStoreSubscriptionStatus();
  
  updateStoreSubscriptionStatus({
    ...currentStatus,
    isSubscribed: false,
    willRenew: false,
    isInGracePeriod: false,
  });
}

/**
 * Handle subscription restoration (e.g., after reinstall)
 * Called by native layer after restore purchases
 */
export function handleSubscriptionRestored(status: StoreSubscriptionStatus): void {
  updateStoreSubscriptionStatus(status);
}

/**
 * Get product info for a specific tier and period
 */
export function getProductInfo(tier: "core" | "premium" | "practitioner", period: "monthly" | "yearly") {
  const key = `${period}${tier.charAt(0).toUpperCase() + tier.slice(1)}` as keyof typeof STORE_SUBSCRIPTION_PRODUCTS;
  return STORE_SUBSCRIPTION_PRODUCTS[key];
}

/**
 * Check if subscription cache is stale (> 24 hours old)
 * Native layer should refresh when stale
 */
export function isSubscriptionCacheStale(): boolean {
  try {
    const cacheTime = localStorage.getItem(STORE_SUB_CACHE_KEY);
    if (!cacheTime) return true;
    
    const cacheDate = new Date(cacheTime);
    const now = new Date();
    const hoursDiff = (now.getTime() - cacheDate.getTime()) / (1000 * 60 * 60);
    
    return hoursDiff > 24;
  } catch {
    return true;
  }
}

/**
 * Clear subscription data (for debugging/testing)
 */
export function clearSubscriptionData(): void {
  localStorage.removeItem(STORE_SUB_STATUS_KEY);
  localStorage.removeItem(STORE_SUB_CACHE_KEY);
}

/**
 * Expose functions to native layer via window object
 * This allows Capacitor/React Native to call these functions
 */
if (typeof window !== 'undefined') {
  (window as any).LifeLabSubscription = {
    updateStatus: updateStoreSubscriptionStatus,
    getStatus: getStoreSubscriptionStatus,
    handleExpired: handleSubscriptionExpired,
    handleRestored: handleSubscriptionRestored,
    isStale: isSubscriptionCacheStale,
  };
}
