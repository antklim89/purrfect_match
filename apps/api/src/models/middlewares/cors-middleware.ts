import { cors } from 'hono/cors';
import { createMiddleware } from 'hono/factory';

import { env } from '../../lib/env';

export const corsMiddleware = createMiddleware(
  cors({
    origin: [env.WEB_URL, env.API_URL],
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  }),
);
