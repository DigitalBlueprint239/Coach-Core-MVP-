/**
 * Safe localStorage wrapper utilities.
 * Provides error handling and fallbacks for storage operations.
 */

/**
 * Safely reads from localStorage with fallback
 * @param key - Storage key
 * @param fallback - Default value if read fails
 * @returns Parsed value or fallback
 */
export function safeGetFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;

    const parsed = JSON.parse(item);
    return parsed as T;
  } catch (error) {
    console.error(`[SafeStorage] Error reading ${key} from localStorage:`, error);
    return fallback;
  }
}

/**
 * Safely writes to localStorage
 * @param key - Storage key
 * @param value - Value to store
 * @returns true if successful, false otherwise
 */
export function safeSetToStorage(key: string, value: unknown): boolean {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`[SafeStorage] Error writing ${key} to localStorage:`, error);

    // Handle quota exceeded
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.warn('[SafeStorage] Storage quota exceeded. Consider clearing old data.');
    }

    return false;
  }
}

/**
 * Safely removes from localStorage
 * @param key - Storage key
 * @returns true if successful, false otherwise
 */
export function safeRemoveFromStorage(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`[SafeStorage] Error removing ${key} from localStorage:`, error);
    return false;
  }
}

/**
 * Safely clears all localStorage
 * @returns true if successful, false otherwise
 */
export function safeClearStorage(): boolean {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    console.error('[SafeStorage] Error clearing localStorage:', error);
    return false;
  }
}

/**
 * Gets available storage space (approximate)
 * @returns Estimated available bytes, or null if unavailable
 */
export function getStorageInfo(): { used: number; available: number } | null {
  try {
    // Estimate used space
    let used = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key);
        used += key.length + (value?.length || 0);
      }
    }

    // Most browsers allow ~5-10MB, estimate 5MB
    const estimated = 5 * 1024 * 1024;

    return {
      used: used * 2, // UTF-16 encoding
      available: estimated - (used * 2)
    };
  } catch (error) {
    console.error('[SafeStorage] Error getting storage info:', error);
    return null;
  }
}

/**
 * Checks if localStorage is available
 * @returns true if localStorage is available and working
 */
export function isStorageAvailable(): boolean {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Safely reads from localStorage with validation
 * @param key - Storage key
 * @param validator - Type guard function
 * @param fallback - Default value if validation fails
 * @returns Validated value or fallback
 */
export function safeGetValidated<T>(
  key: string,
  validator: (val: unknown) => val is T,
  fallback: T
): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;

    const parsed = JSON.parse(item);
    return validator(parsed) ? parsed : fallback;
  } catch (error) {
    console.error(`[SafeStorage] Error reading/validating ${key}:`, error);
    return fallback;
  }
}
