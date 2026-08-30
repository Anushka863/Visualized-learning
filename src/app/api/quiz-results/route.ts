/**
 * Quiz Results API — EduVerse
 *
 * POST /api/quiz-results  — Save a new quiz result to MongoDB
 * GET  /api/quiz-results  — Fetch all quiz results (supports ?subject= and ?limit=)
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import QuizResult, { IQuizResult } from "@/lib/models/QuizResult";

// ─── POST /api/quiz-results ────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json(
      { error: "Database unavailable. Check MONGODB_URI in your .env.local." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { studentName, subject, score, totalQuestions, accuracy, difficulty, timeTaken, classLevel } = body as {
    studentName?: string;
    subject?: string;
    score?: number;
    totalQuestions?: number;
    accuracy?: number;
    difficulty?: string;
    timeTaken?: number;
    classLevel?: string;
  };

  // Basic validation
  if (!studentName || !subject || score === undefined || !totalQuestions || accuracy === undefined || !difficulty) {
    return NextResponse.json(
      {
        error: "Missing required fields",
        required: ["studentName", "subject", "score", "totalQuestions", "accuracy", "difficulty"],
      },
      { status: 400 }
    );
  }

  try {
    const result = await QuizResult.create({
      studentName,
      subject: subject as IQuizResult["subject"],
      score,
      totalQuestions,
      accuracy,
      difficulty: difficulty as IQuizResult["difficulty"],
      timeTaken: timeTaken ?? 0,
      classLevel: classLevel ?? "8",
    });

    return NextResponse.json(
      {
        message: "Quiz result saved successfully",
        data: result,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save quiz result";
    console.error("POST /api/quiz-results error:", message);
    return NextResponse.json({ error: message }, { status: 422 });
  }
}

// ─── GET /api/quiz-results ────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return NextResponse.json(
      { error: "Database unavailable. Check MONGODB_URI in your .env.local." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const subject = searchParams.get("subject");
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 100) : 50;

  try {
    const filter: Partial<Pick<IQuizResult, "subject">> = {};
    if (subject) filter.subject = subject as IQuizResult["subject"];
    const results = await QuizResult.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        count: results.length,
        data: results,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch quiz results";
    console.error("GET /api/quiz-results error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
