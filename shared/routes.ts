import { z } from 'zod';

// Minimal API contract since this is a local-only app.
// We keep this structure to satisfy the project template.

export const api = {};
export const errorSchemas = {};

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
