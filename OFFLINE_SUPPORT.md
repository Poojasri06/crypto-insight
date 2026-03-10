# Offline Support Implementation

This document describes the offline support features added to the Crypto-Insights application.

## Overview

The app now supports offline functionality, allowing users to continue viewing cached market data and information even when their internet connection is unavailable.

## Features

### 1. Service Worker (sw.js)
- **Purpose**: Enables offline caching and service
- **Functionality**:
  - Caches static assets on first load
  - Implements a network-first strategy for API calls (fetches fresh data, falls back to cache)
  - Serves mock data when network is unavailable
  - Automatically syncs when connection is restored

### 2. Offline Manager (lib/offline.ts)
- **Key Functions**:
  - `getIsOnline()`: Check current online/offline status
  - `subscribe()`: Subscribe to online/offline status changes
  - `cacheData()`: Store data with TTL (Time To Live)
  - `getCachedData()`: Retrieve cached data
  - `getLastSyncTime()`: Get timestamp of last sync
  - `clearCache()`: Clear all cached data

### 3. Offline Status Hook (hooks/use-offline-status.ts)
- Tracks online/offline status in real-time
- Monitors last sync time
- Updates UI when connection state changes

### 4. Enhanced Market Data Hook (hooks/use-market.ts)
- Automatically caches market data with 1-hour TTL
- Falls back to cached data when network fails
- Adjusts refetch interval based on connection status
- Reduces retry attempts when offline

### 5. Offline Indicator in Header
- Shows connection status (green/yellow icon)
- Displays last sync time
- Shows informational banner when offline
- Updates in real-time

## How It Works

### Online Mode
1. App fetches fresh data from the API
2. Data is cached locally with a 1-hour TTL
3. Last sync time is recorded
4. UI shows online status indicator

### Offline Mode
1. When network goes down, the service worker intercepts API requests
2. If cached data exists, it's served from cache
3. If no cache exists, mock data is returned
4. UI shows offline status indicator and banner
5. Shows when data was last synced

### Reconnection
1. When connection is restored, the app automatically switches to online mode
2. Refetch interval resumes normal polling (3 seconds)
3. New data is fetched and cached
4. Last sync time is updated
5. Offline banner disappears

## Cached Data

### Market Data
- **Cache Duration**: 1 hour
- **Storage Key**: `offline_cache_marketData`
- **Content**: Full cryptocurrency market data with sentiment

### News Data
- **Cache Duration**: 5 hours (when implemented)
- **Storage Key**: `offline_cache_newsData`
- **Content**: Latest crypto news articles

### Mock Offline Data
When cached data is unavailable, the service worker provides mock data for:
- 5 major cryptocurrencies (Bitcoin, Ethereum, Cardano, Solana, XRP)
- Recent news articles
- Market sentiment data

## Browser Support

Offline support requires:
- Service Workers (Chrome 40+, Firefox 44+, Safari 11.1+, Edge 17+)
- Cache API
- LocalStorage

## Testing Offline

### Using Chrome DevTools
1. Open DevTools (F12)
2. Go to Application → Service Workers
3. Check "Offline" checkbox
4. Navigate the app to see offline behavior

### Using Network Throttling
1. Open DevTools
2. Go to Network tab
3. Set throttling to "Offline"

### Manual Network Disconnect
1. Disable WiFi/Ethernet on your device
2. App will automatically detect and show offline UI

## Data Privacy

- All cached data is stored in browser LocalStorage
- Cache is automatically cleared after TTL expires
- Users can manually clear cache via settings (if implemented)
- No data is sent to external servers for caching

## Performance Impact

- **Initial Load**: Slightly slower due to service worker registration (~100-200ms)
- **Subsequent Loads**: Faster due to cached assets
- **API Calls**: No additional overhead when online
- **Memory**: Minimal - only recent data is cached

## Future Enhancements

1. **Selective Caching**: Allow users to choose what data to cache
2. **Sync Optimization**: Smart syncing that only updates changed data
3. **Data Expiration UI**: Show when cached data expires
4. **Manual Sync Button**: Allow users to force a sync
5. **Background Sync API**: Automatically sync data when connection restored
6. **IndexedDB**: Use IndexedDB for larger datasets instead of LocalStorage

## Troubleshooting

### Service Worker Not Registering
- Check browser console for errors
- Ensure app is served over HTTPS (localhost is exception)
- Clear browser cache and hard refresh

### Offline Data Not Appearing
- Check Application → Cache Storage in DevTools
- Verify LocalStorage has `offline_cache_*` entries
- Check service worker status in DevTools

### Outdated Cached Data
- Cache automatically expires after TTL
- Use DevTools to manually clear cache
- Force reload with Ctrl+Shift+R
