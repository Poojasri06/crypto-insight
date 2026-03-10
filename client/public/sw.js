const CACHE_NAME = 'crypto-insights-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/index.css',
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache).catch(() => {
        // It's okay if some URLs fail to cache during install
        console.log('Some resources failed to cache during install');
      });
    })
  );
  self.skipWaiting();
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests differently
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone the response and cache it
          const clonedResponse = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, clonedResponse);
          });
          return response;
        })
        .catch(() => {
          // If network fails, try to get from cache
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Return mock offline data for API requests
            return generateOfflineResponse(url.pathname);
          });
        })
    );
  } else {
    // For non-API requests, use cache-first strategy
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request)
          .then((response) => {
            // Cache successful responses
            if (response && response.status === 200) {
              const clonedResponse = response.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, clonedResponse);
              });
            }
            return response;
          })
          .catch(() => {
            // Fallback response for failed requests
            return new Response('Offline - Resource not available', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain',
              }),
            });
          });
      })
    );
  }
});

// Generate offline mock data based on API endpoint
function generateOfflineResponse(pathname) {
  if (pathname === '/api/market') {
    const mockData = [
      {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'BTC',
        image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        current_price_usd: 42500,
        current_price_inr: 3541250,
        price_change_percentage_24h: 2.5,
        market_cap_usd: 850000000000,
        sentiment: 'positive',
        sentiment_score: 0.75,
        last_updated: new Date().toISOString(),
      },
      {
        id: 'ethereum',
        name: 'Ethereum',
        symbol: 'ETH',
        image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        current_price_usd: 2300,
        current_price_inr: 191000,
        price_change_percentage_24h: 1.8,
        market_cap_usd: 276000000000,
        sentiment: 'positive',
        sentiment_score: 0.72,
        last_updated: new Date().toISOString(),
      },
      {
        id: 'cardano',
        name: 'Cardano',
        symbol: 'ADA',
        image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
        current_price_usd: 0.98,
        current_price_inr: 81.50,
        price_change_percentage_24h: -1.2,
        market_cap_usd: 35000000000,
        sentiment: 'neutral',
        sentiment_score: 0.5,
        last_updated: new Date().toISOString(),
      },
      {
        id: 'solana',
        name: 'Solana',
        symbol: 'SOL',
        image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
        current_price_usd: 125.50,
        current_price_inr: 10437.50,
        price_change_percentage_24h: 3.2,
        market_cap_usd: 55000000000,
        sentiment: 'positive',
        sentiment_score: 0.68,
        last_updated: new Date().toISOString(),
      },
      {
        id: 'ripple',
        name: 'XRP',
        symbol: 'XRP',
        image: 'https://assets.coingecko.com/coins/images/44/large/xrp.png',
        current_price_usd: 2.10,
        current_price_inr: 174.75,
        price_change_percentage_24h: -0.5,
        market_cap_usd: 115000000000,
        sentiment: 'neutral',
        sentiment_score: 0.55,
        last_updated: new Date().toISOString(),
      },
    ];
    return new Response(JSON.stringify(mockData), {
      status: 200,
      headers: new Headers({
        'Content-Type': 'application/json',
        'X-Offline-Data': 'true',
      }),
    });
  }

  if (pathname === '/api/news') {
    const mockNews = [
      {
        title: 'Bitcoin Reaches New Milestone',
        description: '(Offline Cache) Bitcoin continues its bullish trend with strong market performance.',
        url: '#',
        source: 'Crypto News',
        pubDate: new Date().toISOString(),
        sentiment: 'positive',
      },
      {
        title: 'Ethereum Network Update',
        description: '(Offline Cache) Major network improvements planned for Q1.',
        url: '#',
        source: 'Ethereum Blog',
        pubDate: new Date(Date.now() - 3600000).toISOString(),
        sentiment: 'positive',
      },
      {
        title: 'Market Consolidation Phase',
        description: '(Offline Cache) Crypto markets entering consolidation period.',
        url: '#',
        source: 'Market Analysis',
        pubDate: new Date(Date.now() - 7200000).toISOString(),
        sentiment: 'neutral',
      },
    ];
    return new Response(JSON.stringify(mockNews), {
      status: 200,
      headers: new Headers({
        'Content-Type': 'application/json',
        'X-Offline-Data': 'true',
      }),
    });
  }

  return new Response(JSON.stringify({ error: 'Offline - API not available' }), {
    status: 503,
    headers: new Headers({
      'Content-Type': 'application/json',
    }),
  });
}
