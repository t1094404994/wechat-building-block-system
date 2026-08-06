import { MongoClient, Db } from 'mongodb';
import { env } from '../config/env';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectMongo(): Promise<Db> {
  if (db) return db;

  client = new MongoClient(env.mongoUrl);
  await client.connect();
  db = client.db(env.mongoDbName);
  return db;
}

export async function getMongoDb(): Promise<Db> {
  if (!db) return connectMongo();
  return db;
}

export async function disconnectMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
