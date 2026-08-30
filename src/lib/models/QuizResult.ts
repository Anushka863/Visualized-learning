/**
 * QuizResult Mongoose Model — EduVerse
 *
 * Represents a student's quiz attempt result saved to MongoDB.
 * Maps directly to the quiz data structures already used in
 * /app/quiz/page.tsx (subject, difficulty, score, accuracy).
 *
 * Collection: quiz_results (in database: eduverse)
 */

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IQuizResult extends Document {
  studentName: string;
  subject: "physics" | "chemistry" | "biology" | "space" | "mixed";
  score: number;
  totalQuestions: number;
  accuracy: number;        // 0-100 percentage
  difficulty: "easy" | "medium" | "hard";
  timeTaken: number;       // seconds
  classLevel: string;      // e.g. "8" for Class 8
  createdAt: Date;
  updatedAt: Date;
}

const QuizResultSchema = new Schema<IQuizResult>(
  {
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      enum: {
        values: ["physics", "chemistry", "biology", "space", "mixed"],
        message: "Subject must be one of: physics, chemistry, biology, space, mixed",
      },
    },
    score: {
      type: Number,
      required: [true, "Score is required"],
      min: [0, "Score cannot be negative"],
    },
    totalQuestions: {
      type: Number,
      required: [true, "Total questions is required"],
      min: [1, "Must have at least 1 question"],
    },
    accuracy: {
      type: Number,
      required: [true, "Accuracy is required"],
      min: [0, "Accuracy cannot be below 0"],
      max: [100, "Accuracy cannot exceed 100"],
    },
    difficulty: {
      type: String,
      required: [true, "Difficulty is required"],
      enum: {
        values: ["easy", "medium", "hard"],
        message: "Difficulty must be easy, medium, or hard",
      },
    },
    timeTaken: {
      type: Number,
      default: 0,
      min: [0, "Time taken cannot be negative"],
    },
    classLevel: {
      type: String,
      default: "8",
      trim: true,
    },
  },
  {
    timestamps: true,           // adds createdAt + updatedAt automatically
    collection: "quiz_results", // explicit collection name
  }
);

// Index for common queries
QuizResultSchema.index({ subject: 1, createdAt: -1 });
QuizResultSchema.index({ studentName: 1 });

// Prevent model re-registration during Next.js hot-reload
const QuizResult: Model<IQuizResult> =
  mongoose.models.QuizResult ||
  mongoose.model<IQuizResult>("QuizResult", QuizResultSchema);

export default QuizResult;
