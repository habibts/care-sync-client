import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing. Copy .env.example to .env.local and fill it in.");
}

// In development every saved file reloads this module, so the connection is kept
// on globalThis. Otherwise each reload would open one more.
const store = globalThis as typeof globalThis & { mongoClient?: MongoClient };

/** Connects by itself the first time it's used. */
export const mongoClient = (store.mongoClient ??= new MongoClient(uri, {
  serverSelectionTimeoutMS: 8000,
}));
