/**
 * MongoDB connection singleton for EduVerse.
 *
 * Uses a module-level cache so that the connection is reused across
 * Next.js hot-reloads in development and across serverless invocations
 * in production (connection pooling).
 *
 * Usage:
 *   import connectDB from "@/lib/mongodb";
 *   await connectDB();
 */

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  console.warn(
    "⚠️  MONGODB_URI is not defined. " +
      "Add it to .env.local to enable database features. " +
      "See .env.example for the format."
  );
}

/**
 * Global cache to prevent multiple connections during Next.js hot-reload.
 */
declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

const cached = global._mongooseCache ?? { conn: null, promise: null };
global._mongooseCache = cached;

async function connectDB(): Promise<typeof mongoose | null> {
  // If MONGODB_URI is not set, return null gracefully (app won't crash)
  if (!MONGODB_URI) {
    return null;
  }

  // Return existing connection if already established
  if (cached.conn) {
    return cached.conn;
  }

  // Create a new connection promise if one doesn't exist
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      dbName: "eduverse",
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✅ MongoDB connected successfully (database: eduverse)");
        return mongooseInstance;
      })
      .catch((err) => {
        console.error("❌ MongoDB connection error:", err.message);
        cached.promise = null; // allow retry on next request
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export default connectDB;

/**
 * Returns a readable connection status string for health checks.
 */
export function getConnectionStatus(): "connected" | "disconnected" | "connecting" | "unavailable" {
  if (!MONGODB_URI) return "unavailable";
  const state = mongoose.connection.readyState;
  switch (state) {
    case 1:
      return "connected";
    case 2:
      return "connecting";
    default:
      return "disconnected";
  }
}
