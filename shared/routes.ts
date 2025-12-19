import { z } from 'zod';
import { CryptoDataSchema } from './schema';

export const api = {
  market: {
    list: {
      method: 'GET' as const,
      path: '/api/market',
      responses: {
        200: z.array(CryptoDataSchema),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/market/:id',
      responses: {
        200: CryptoDataSchema,
        404: z.object({ message: z.string() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
