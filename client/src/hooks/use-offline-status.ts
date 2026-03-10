import { useState, useEffect } from "react";
import { offlineManager } from "@/lib/offline";

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(() => offlineManager.getIsOnline());
  const [lastSyncTime, setLastSyncTime] = useState(() => offlineManager.getLastSyncTime());

  useEffect(() => {
    const unsubscribe = offlineManager.subscribe((online) => {
      setIsOnline(online);
    });

    const syncInterval = setInterval(() => {
      setLastSyncTime(offlineManager.getLastSyncTime());
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(syncInterval);
    };
  }, []);

  return { isOnline, lastSyncTime };
}
