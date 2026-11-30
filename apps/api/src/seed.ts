import { openDatabase, resolveDatabasePath } from "./db.js";
import { MembersRepository } from "./members.repository.js";

const dbPath = resolveDatabasePath();
const db = openDatabase(dbPath);

try {
  const repo = new MembersRepository(db);
  const result = repo.seedIfEmpty();
  if (result.seeded) {
    console.log(`[seed] Seeded ${result.count} members into ${dbPath}`);
  } else {
    console.log(`[seed] Database already contains ${result.count} members (${dbPath}); skipped.`);
  }
} finally {
  db.close();
}
