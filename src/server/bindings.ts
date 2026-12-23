import { getSecret } from 'astro:env/server';
import { defineMiddleware } from 'astro:middleware';

// Registered only by the optional Worker build. CLI scripts use process.env.
export const onRequest = defineMiddleware(({ locals }, next) => {
  locals.readBinding = getSecret;
  return next();
});
