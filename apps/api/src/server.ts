import { createApiServer } from "./app.js";
import { openDatabase, resolveDatabasePath } from "./db.js";
import { MembersRepository } from "./members.repository.js";

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";
const adminPasscode = process.env.ADMIN_PASSCODE?.trim() || undefined;
const corsOrigin = process.env.CORS_ORIGIN?.trim() || "*";

const dbPath = resolveDatabasePath();
const db = openDatabase(dbPath);
const repo = new MembersRepository(db);
const seedResult = repo.seedIfEmpty();
if (seedResult.seeded) {
  console.log(`[api] Auto-seeded ${seedResult.count} members into ${dbPath}`);
}

const server = createApiServer({ repository: repo, adminPasscode, corsOrigin });

server.listen(port, host, () => {
  console.log(`[api] Listening on http://${host}:${port} (db: ${dbPath})`);
});

function shutdown(): void {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
