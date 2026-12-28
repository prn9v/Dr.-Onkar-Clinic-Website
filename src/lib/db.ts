import mongoose from "mongoose";

const cache = globalThis as typeof globalThis & { mongooseConnection?: Promise<typeof mongoose> };

/** One connection per server process, kept across hot reloads and serverless invocations. */
export function connectDb(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error("MONGODB_URI is not set");
  cache.mongooseConnection ??= mongoose.connect(uri, { bufferCommands: false }).catch((error: unknown) => {
    cache.mongooseConnection = undefined; // let the next request try again
    throw error;
  });
  return cache.mongooseConnection;
}
