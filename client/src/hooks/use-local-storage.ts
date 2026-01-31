import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

const memoryCache = new Map<string, unknown>();
const DEBOUNCE_MS = 300;
const MAX_RETRIES = 3;

function isStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function safeJsonParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    console.warn('Failed to parse localStorage value, using fallback');
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const { toast } = useToast();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);
  const storageAvailable = useRef(isStorageAvailable());
  
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (memoryCache.has(key)) {
      return memoryCache.get(key) as T;
    }
    if (typeof window === "undefined" || !storageAvailable.current) {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      const parsed = safeJsonParse(item, initialValue);
      memoryCache.set(key, parsed);
      return parsed;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      setStoredValue(prev => {
        const valueToStore = value instanceof Function ? value(prev) : value;
        memoryCache.set(key, valueToStore);
        
        if (debounceRef.current) {
          clearTimeout(debounceRef.current);
        }
        
        debounceRef.current = setTimeout(() => {
          if (typeof window !== "undefined" && storageAvailable.current) {
            try {
              const serialized = JSON.stringify(valueToStore);
              window.localStorage.setItem(key, serialized);
              retryCountRef.current = 0;
            } catch (writeError) {
              console.error('Error writing to localStorage:', writeError);
              
              if (writeError instanceof DOMException && writeError.name === 'QuotaExceededError') {
                toast({
                  title: "Storage full",
                  description: "Your browser storage is full. Consider exporting and clearing old data.",
                  variant: "destructive",
                });
              } else if (retryCountRef.current < MAX_RETRIES) {
                retryCountRef.current++;
                setTimeout(() => {
                  try {
                    window.localStorage.setItem(key, JSON.stringify(valueToStore));
                  } catch {
                    console.error('Retry failed for localStorage write');
                  }
                }, 100 * retryCountRef.current);
              }
            }
          }
        }, DEBOUNCE_MS);
        
        return valueToStore;
      });
    } catch (error) {
      console.error('Error in setValue:', error);
      toast({
        title: "Error saving data",
        description: "Could not save your changes. Please try again.",
        variant: "destructive",
      });
    }
  }, [key, toast]);
  
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        const parsed = safeJsonParse(e.newValue, storedValue);
        memoryCache.set(key, parsed);
        setStoredValue(parsed);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
}

export function clearMemoryCache(): void {
  memoryCache.clear();
}

export function getMemoryCacheSize(): number {
  return memoryCache.size;
}
