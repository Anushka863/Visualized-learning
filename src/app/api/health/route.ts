/**
 * GET /api/health
 *
 * Returns application health status including MongoDB connectivity.
 * Use this endpoint to verify the database is connected before a demo.
 *
 * Example response:
 * {
 *   "status": "ok",
 *   "database": "connected",
 *   "timestamp": "2024-01-01T00:00:00.000Z"
 * }
 */

import { NextResponse } from "next/server";
import connectDB, { getConnectionStatus } from "@/lib/mongodb";

export async function GET() {
  // Attempt connection (no-op if already connected)
  try {
    await connectDB();
  } catch {
    // Connection error is logged inside connectDB; we still return a response
  }

  const dbStatus = getConnectionStatus();

  return NextResponse.json(
    {
      status: "ok",
      database: dbStatus,
      timestamp: new Date().toISOString(),
      app: "EduVerse",
      version: "1.0.0",
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
