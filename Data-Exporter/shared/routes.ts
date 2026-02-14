import { z } from 'zod';
import { placeSchema, searchResponseSchema } from './schema';

export const api = {
  places: {
    search: {
      method: 'GET' as const,
      path: '/api/places/search' as const,
      input: z.object({
        query: z.string().min(1),
        pagetoken: z.string().optional(),
      }),
      responses: {
        200: searchResponseSchema,
        400: z.object({ message: z.string() }),
        500: z.object({ message: z.string() }),
      },
    },
    export: {
      method: 'GET' as const,
      path: '/api/places/export/:searchId' as const,
      responses: {
        200: z.any(), // Binary/Blob response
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
