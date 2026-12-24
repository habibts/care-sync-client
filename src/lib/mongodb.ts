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

/**
 * Makes sure there is a working connection. Online, the website is paused between visits,
 * which can break off the first connection. The driver doesn't open a new one by itself then.
 */
export const connectDatabase = () => mongoClient.connect().catch(() => mongoClient.connect());
