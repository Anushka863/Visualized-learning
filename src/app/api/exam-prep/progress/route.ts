/**
 * Exam Prep Progress API — EduVerse
 * GET  /api/exam-prep/progress  — Fetch progress for a student+topic
 * POST /api/exam-prep/progress  — Create or upsert progress
 * PATCH /api/exam-prep/progress — Partial update of specific fields
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import ExamPrepProgress from "@/lib/models/ExamPrepProgress";

// Weights for completion percentage calculation
const COMPLETION_WEIGHTS = {
  notesProgress:    0.10,
  flashcardProgress:0.15,
  mindMapProgress:  0.10,
  revisionProgress: 0.10,
  HOTSScore:        0.20,
  practiceScore:    0.20,
  PYQScore:         0.15,
};

function calculateCompletion(data: Record<string, number>): number {
  let total = 0;
  for (const [key, weight] of Object.entries(COMPLETION_WEIGHTS)) {
    total += (data[key] ?? 0) * weight;
  }
  return Math.round(Math.min(total, 100));
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const studentId  = searchParams.get("studentId");
  const classLevel = searchParams.get("classLevel");
  const subject    = searchParams.get("subject");
  const topic      = searchParams.get("topic");

  if (!studentId || !classLevel) {
    return NextResponse.json({ error: "studentId and classLevel are required" }, { status: 400 });
  }

  try {
    const filter: Record<string, string> = { studentId, classLevel };
    if (subject) filter.subject = subject;
    if (topic)   filter.topic   = topic;

    const results = await ExamPrepProgress.find(filter).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ count: results.length, data: results }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { studentId, studentName, classLevel, subject, topic } = body as Record<string, string>;
  if (!studentId || !studentName || !classLevel || !subject || !topic) {
    return NextResponse.json({ error: "Missing required fields: studentId, studentName, classLevel, subject, topic" }, { status: 400 });
  }

  try {
    const completionPercentage = calculateCompletion(body as Record<string, number>);

    const result = await ExamPrepProgress.findOneAndUpdate(
      { studentId, classLevel, subject, topic },
      { ...body, completionPercentage, lastVisited: new Date() },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json({ message: "Progress saved", data: result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { studentId, classLevel, subject, topic, ...updates } = body as Record<string, unknown>;
  if (!studentId || !classLevel || !subject || !topic) {
    return NextResponse.json({ error: "Missing: studentId, classLevel, subject, topic" }, { status: 400 });
  }

  try {
    // Re-fetch current doc to recalculate completion
    const current = await ExamPrepProgress.findOne({ studentId, classLevel, subject, topic }).lean();
    const merged = { ...(current as Record<string, unknown> || {}), ...updates };
    const completionPercentage = calculateCompletion(merged as Record<string, number>);

    const result = await ExamPrepProgress.findOneAndUpdate(
      { studentId, classLevel, subject, topic },
      { $set: { ...updates, completionPercentage, lastVisited: new Date() } },
      { new: true, runValidators: true }
    );

    if (!result) {
      return NextResponse.json({ error: "Progress record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Progress updated", data: result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
