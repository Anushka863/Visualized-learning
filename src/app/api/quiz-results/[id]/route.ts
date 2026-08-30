/**
 * Quiz Result by ID — EduVerse
 *
 * GET    /api/quiz-results/:id  — Fetch a single quiz result
 * PUT    /api/quiz-results/:id  — Update a quiz result (e.g. add a note)
 * DELETE /api/quiz-results/:id  — Delete a quiz result
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import QuizResult from "@/lib/models/QuizResult";

type RouteContext = { params: Promise<{ id: string }> };

// ─── GET /api/quiz-results/:id ─────────────────────────────────────────────
export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;

  try {
    const result = await QuizResult.findById(id).lean();
    if (!result) {
      return NextResponse.json({ error: "Quiz result not found" }, { status: 404 });
    }
    return NextResponse.json({ data: result }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch quiz result";
    console.error(`GET /api/quiz-results/${id} error:`, message);
    return NextResponse.json({ error: "Invalid ID or server error" }, { status: 400 });
  }
}

// ─── PUT /api/quiz-results/:id ─────────────────────────────────────────────
export async function PUT(req: NextRequest, context: RouteContext) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Only allow updating safe fields (not ID, timestamps)
  const allowedFields = ["studentName", "timeTaken", "classLevel"];
  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) updates[field] = body[field];
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No updatable fields provided", updatable: allowedFields },
      { status: 400 }
    );
  }

  try {
    const updated = await QuizResult.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Quiz result not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Quiz result updated", data: updated },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update quiz result";
    console.error(`PUT /api/quiz-results/${id} error:`, message);
    return NextResponse.json({ error: message }, { status: 422 });
  }
}

// ─── DELETE /api/quiz-results/:id ──────────────────────────────────────────
export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;

  try {
    const deleted = await QuizResult.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Quiz result not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Quiz result deleted successfully", id },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete quiz result";
    console.error(`DELETE /api/quiz-results/${id} error:`, message);
    return NextResponse.json({ error: "Invalid ID or server error" }, { status: 400 });
  }
}
