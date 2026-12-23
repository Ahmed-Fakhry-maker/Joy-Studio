import type { APIRoute } from 'astro';
import { catalog } from '../../lib/catalog';

export const prerender = true;

export const GET: APIRoute = async () => {
  return new Response(JSON.stringify(catalog.discovery), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
