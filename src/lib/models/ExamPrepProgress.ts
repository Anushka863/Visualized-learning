/**
 * ExamPrepProgress Mongoose Model — EduVerse
 *
 * Tracks a student's progress across all Exam Prep activities
 * for a specific class + subject + topic combination.
 *
 * Collection: exam_prep_progress (in database: eduverse)
 */

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExamPrepProgress extends Document {
  studentId: string;       // localStorage UUID or name-based hash
  studentName: string;
  classLevel: string;      // "6" through "12"
  subject: string;         // "physics" | "chemistry" | "biology"
  topic: string;           // e.g. "Human Circulation"
  subTopic?: string;       // optional sub-topic

  // Activity completion (0-100)
  notesProgress: number;
  flashcardProgress: number;
  flashcardMastery: number;    // number of cards mastered
  mindMapProgress: number;
  revisionProgress: number;
  diagramScore: number;

  // Scores (0-100)
  HOTSScore: number;
  practiceScore: number;
  PYQScore: number;

  // Flashcard detail
  flashcardTotal: number;
  flashcardKnown: number;
  flashcardNeedPractice: number;

  // Self-assessment
  confidence: number;          // 0=not confident, 25=somewhat, 50=confident, 75=very confident

  // Analytics
  timeSpent: number;           // seconds
  lastVisited: Date;
  revisedAt?: Date;

  // Aggregated
  completionPercentage: number; // weighted sum of all activities
  xpEarned: number;
  weakTopics: string[];
  badges: string[];

  createdAt: Date;
  updatedAt: Date;
}

const ExamPrepProgressSchema = new Schema<IExamPrepProgress>(
  {
    studentId: {
      type: String,
      required: true,
      trim: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    classLevel: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    subTopic: { type: String, trim: true },

    // Activity progress (0-100 each)
    notesProgress:    { type: Number, default: 0, min: 0, max: 100 },
    flashcardProgress:{ type: Number, default: 0, min: 0, max: 100 },
    flashcardMastery: { type: Number, default: 0, min: 0 },
    mindMapProgress:  { type: Number, default: 0, min: 0, max: 100 },
    revisionProgress: { type: Number, default: 0, min: 0, max: 100 },
    diagramScore:     { type: Number, default: 0, min: 0, max: 100 },

    // Scores
    HOTSScore:    { type: Number, default: 0, min: 0, max: 100 },
    practiceScore:{ type: Number, default: 0, min: 0, max: 100 },
    PYQScore:     { type: Number, default: 0, min: 0, max: 100 },

    // Flashcard detail
    flashcardTotal:       { type: Number, default: 0 },
    flashcardKnown:       { type: Number, default: 0 },
    flashcardNeedPractice:{ type: Number, default: 0 },

    // Self-assessment confidence (0, 25, 50, 75)
    confidence: { type: Number, default: -1 },

    // Analytics
    timeSpent:   { type: Number, default: 0 },
    lastVisited: { type: Date, default: Date.now },
    revisedAt:   { type: Date },

    // Aggregate
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    xpEarned: { type: Number, default: 0 },
    weakTopics: [{ type: String }],
    badges: [{ type: String }],
  },
  {
    timestamps: true,
    collection: "exam_prep_progress",
  }
);

// Compound index for fast lookups
ExamPrepProgressSchema.index({ studentId: 1, classLevel: 1, subject: 1, topic: 1 }, { unique: true });
ExamPrepProgressSchema.index({ studentId: 1, classLevel: 1 });

const ExamPrepProgress: Model<IExamPrepProgress> =
  mongoose.models.ExamPrepProgress ||
  mongoose.model<IExamPrepProgress>("ExamPrepProgress", ExamPrepProgressSchema);

export default ExamPrepProgress;
