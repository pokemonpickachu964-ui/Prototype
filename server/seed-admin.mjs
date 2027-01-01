/**
 * Create/promote the initial admin account (see README "Admin account").
 *
 *   1. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env (see .env.example)
 *   2. Run: npm run seed:admin
 *
 * The server also runs this automatically on startup when the variables
 * are set, so seeding once is enough. Safe to re-run: an existing account
 * with that email is promoted to admin, never duplicated.
 */
import { loadProjectEnv, createAuthServer } from './server.mjs';

loadProjectEnv();

const email = (process.env.ADMIN_EMAIL ?? '').trim();
const password = process.env.ADMIN_PASSWORD ?? '';
if (!email || !password) {
  console.error(
    'ADMIN_EMAIL and ADMIN_PASSWORD must be set (in .env or the environment) — see .env.example.',
  );
  process.exit(1);
}

// Constructing the server runs the idempotent seeding and persists it.
createAuthServer();
console.log('Done. Start the API with `npm run server` and sign in at /admin/login.');
