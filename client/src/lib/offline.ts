// Offline utilities for detecting and managing offline mode
export interface OfflineData {
  isOnline: boolean;
  lastSyncTime?: number;
  cachedMarketData?: any[];
  cachedNewsData?: any[];
}

class OfflineManager {
  private isOnline: boolean = navigator.onLine;
  private listeners: ((isOnline: boolean) => void)[] = [];
  private storage: Storage = localStorage;

  constructor() {
    window.addEventListener('online', () => this.setOnline(true));
    window.addEventListener('offline', () => this.setOnline(false));
  }

  private setOnline(online: boolean) {
    this.isOnline = online;
    this.notifyListeners();
  }

  getIsOnline(): boolean {
    return this.isOnline;
  }

  subscribe(callback: (isOnline: boolean) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.isOnline));
  }

  cacheData(key: string, data: any, ttl: number = 3600000): void {
    try {
      const cacheEntry = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      this.storage.setItem(`offline_cache_${key}`, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error('Error caching data:', error);
    }
  }

  getCachedData(key: string): any | null {
    try {
      const cached = this.storage.getItem(`offline_cache_${key}`);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      const now = Date.now();

      // Check if cache has expired
      if (now - cacheEntry.timestamp > cacheEntry.ttl) {
        this.storage.removeItem(`offline_cache_${key}`);
        return null;
      }

      return cacheEntry.data;
    } catch (error) {
      console.error('Error retrieving cached data:', error);
      return null;
    }
  }

  clearCache(): void {
    const keys = Object.keys(this.storage);
    keys.forEach((key) => {
      if (key.startsWith('offline_cache_')) {
        this.storage.removeItem(key);
      }
    });
  }

  getLastSyncTime(): number | null {
    try {
      const syncTime = this.storage.getItem('last_sync_time');
      return syncTime ? parseInt(syncTime, 10) : null;
    } catch {
      return null;
    }
  }

  setLastSyncTime(time: number): void {
    try {
      this.storage.setItem('last_sync_time', time.toString());
    } catch (error) {
      console.error('Error setting sync time:', error);
    }
  }
}

export const offlineManager = new OfflineManager();
