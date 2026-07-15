import "server-only";

import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  competitionMongoClientPromise?: Promise<MongoClient>;
};

export function getCompetitionMongoClient(): Promise<MongoClient> {
  const uri = process.env.DATABASE_URI;
  if (!uri) throw new Error("DATABASE_URI is not configured.");

  if (!globalForMongo.competitionMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      readPreference: "secondaryPreferred",
      serverSelectionTimeoutMS: 10_000,
    });
    globalForMongo.competitionMongoClientPromise = client.connect().catch((error) => {
      globalForMongo.competitionMongoClientPromise = undefined;
      throw error;
    });
  }

  return globalForMongo.competitionMongoClientPromise;
}
