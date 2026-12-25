import { MongoClient, Db } from "mongodb";

const g = globalThis as unknown as { _db?: Promise<Db> };

async function connect(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  console.log("========================>", uri)
  if (!uri) throw new Error("MONGODB_URI is not set");
  const client = await new MongoClient(uri, { maxPoolSize: 5 }).connect();
  const db = client.db(process.env.MONGODB_DB || "liftlog");
  await Promise.all([
    db.collection("users").createIndex({ username: 1 }, { unique: true }),
    db.collection("sets").createIndex({ userId: 1, exerciseId: 1, date: 1 }),
    db.collection("exercises").createIndex({ userId: 1 }),
    db.collection("attempts").createIndex({ at: 1 }, { expireAfterSeconds: 900 }),
  ]);
  return db;
}

export function getDb() {
  if (!g._db) g._db = connect().catch((e) => { g._db = undefined; throw e; });
  return g._db;
}
