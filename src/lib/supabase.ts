import { createClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';
import type { APIContext } from 'astro';

export function env(
  name: string,
  locals?: APIContext['locals'],
): string | undefined {
  // A Worker must use its own runtime bindings, even if a key is missing.
  if (locals?.readBinding) return locals.readBinding(name);
  return (
    (import.meta.env as Record<string, string | undefined> | undefined)?.[
      name
    ] ||
    (typeof process !== 'undefined' ? process.env[name] : undefined)
  );
}
export function isDemo(locals?: APIContext['locals']): boolean {
  return (
    !!import.meta.env?.DEV &&
    ![
      'PUBLIC_SUPABASE_URL',
      'PUBLIC_SUPABASE_ANON_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
      'UPSTASH_REDIS_REST_URL',
      'UPSTASH_REDIS_REST_TOKEN',
      'PROVIDER_WEBHOOK_SECRET',
    ].some((key) => env(key, locals))
    && (env('JOY_SCORE_CATALOG', locals) ?? 'bundled') === 'bundled'
  );
}
export function supabaseAdmin(locals?: APIContext['locals']) {
  const url = env('PUBLIC_SUPABASE_URL', locals);
  const key = env('SUPABASE_SERVICE_ROLE_KEY', locals);
  if (!url || !key) throw new Error('Supabase server credentials are missing.');
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export function supabaseBrowser() {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
