/** biome-ignore-all lint/suspicious/noConsole: ok */
import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { db } from './lib/db';

try {
  await migrate(db, { migrationsFolder: './db/migrations' });
  console.log('Database migration completed');
  process.exit(0);
} catch (error) {
  console.log('Database migration failed');
  console.error(error);
  process.exit(1);
}
