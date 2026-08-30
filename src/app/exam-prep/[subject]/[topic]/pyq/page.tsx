"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ScrollText,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Award,
  Key,
  BookOpen,
  Send,
  HelpCircle,
  FileCheck
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface PYQQuestion {
  id: string;
  marks: number;
  questionType: string;
  question: string;
  context?: string;
  modelAnswer: string;
  importantKeywords: string[];
  expectedPoints: string[];
  markingGuidance: string;
}

export default function PYQPracticePage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [questions, setQuestions] = useState<PYQQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<number>(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());

  const fetchPYQ = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "pyq",
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate PYQ-style practice questions");

      const raw = Array.isArray(json.data) ? json.data : (json.data?.questions || []);
      if (raw.length === 0) throw new Error("No questions returned");

      setQuestions(raw);
      setActiveTab(0);
      setRevealedAnswers(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PYQ questions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPYQ();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRevealSolution = (index: number) => {
    const nextRevealed = new Set(revealedAnswers);
    nextRevealed.add(index);
    setRevealedAnswers(nextRevealed);

    // Save progress
    const revealedCount = nextRevealed.size;
    const progressPct = Math.round((revealedCount / questions.length) * 100);
    const xp = addXP(5);

    saveProgress({
      PYQScore: Math.max(progress.PYQScore || 0, progressPct),
      xpEarned: progress.xpEarned + xp,
    } as Parameters<typeof saveProgress>[0]);
  };

  const currentQ = questions[activeTab];

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  return (
    <main className="min-h-screen pt-20 pb-16">
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link
            href={`${baseUrl}${urlSuffix}`}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ChevronLeft className="w-4 h-4" /> Back to {topicName}
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-purple to-edu-orange flex items-center justify-center glow-purple">
                <ScrollText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">PYQ-Style Practice</h1>
                <p className="text-sm text-muted-foreground">
                  Exam-pattern questions (1M, 2M, 3M, 5M & Case-based) with CBSE marking guidance
                </p>
              </div>
            </div>

            <div className="text-xs px-3 py-1.5 rounded-full bg-edu-orange/15 text-edu-orange border border-edu-orange/30 font-medium">
              CBSE Examination Standard
            </div>
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-purple to-edu-orange flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Synthesizing PYQ-Style Questions...</p>
                <p className="text-muted-foreground text-sm">Structuring marking criteria, keywords & expected answer points</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-purple" />
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center border border-destructive/20">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={fetchPYQ}
              className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Main Content Area */}
        {!loading && questions.length > 0 && currentQ && (
          <div className="space-y-6">
            {/* Tabs for Marks Breakdown */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {questions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                    activeTab === idx
                      ? "bg-edu-purple text-white border-edu-purple"
                      : "glass hover:bg-white/10 border-transparent text-muted-foreground"
                  }`}
                >
                  Q{idx + 1} ({q.marks} Mark{q.marks > 1 ? "s" : ""})
                  {revealedAnswers.has(idx) && " ✓"}
                </button>
              ))}
            </div>

            {/* Question Workspace */}
            <div className="glass rounded-3xl p-8 border border-white/10 space-y-6">
              {/* Question Meta Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-edu-purple/20 text-edu-purple font-semibold">
                    {currentQ.questionType || `${currentQ.marks} Marks`}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Question {activeTab + 1} of {questions.length}
                  </span>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-edu-orange/20 text-edu-orange font-bold">
                  Weightage: {currentQ.marks} Marks
                </span>
              </div>

              {/* Context if case-based */}
              {currentQ.context && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-muted-foreground italic leading-relaxed">
                  {currentQ.context}
                </div>
              )}

              {/* Question Statement */}
              <h2 className="text-xl md:text-2xl font-bold leading-relaxed text-foreground">
                {currentQ.question}
              </h2>

              {/* Interactive Student Drafting Area */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Draft your answer before checking model points:
                </label>
                <textarea
                  value={studentAnswers[activeTab] || ""}
                  onChange={(e) =>
                    setStudentAnswers((prev) => ({
                      ...prev,
                      [activeTab]: e.target.value,
                    }))
                  }
                  placeholder="Type your examination draft answer here..."
                  rows={4}
                  className="w-full p-4 rounded-2xl bg-black/40 border border-white/10 text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:border-edu-purple transition-all resize-none"
                />
              </div>

              {/* Action Button */}
              {!revealedAnswers.has(activeTab) ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRevealSolution(activeTab)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-edu-purple to-edu-orange text-white font-bold text-sm flex items-center justify-center gap-2 glow-purple"
                >
                  <Eye className="w-4 h-4" /> Check Model Answer & Marking Scheme (+5 XP)
                </motion.button>
              ) : (
                /* Revealed Solution Section */
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pt-4 border-t border-white/10">
                  {/* Model Answer */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-widest text-edu-cyan flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4" /> Model Answer
                    </div>
                    <div className="p-5 rounded-2xl bg-edu-cyan/5 border border-edu-cyan/20 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                      {currentQ.modelAnswer}
                    </div>
                  </div>

                  {/* Keywords */}
                  {currentQ.importantKeywords && currentQ.importantKeywords.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-widest text-edu-orange flex items-center gap-1.5">
                        <Key className="w-4 h-4" /> Essential Keywords (Mandatory for full marks)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentQ.importantKeywords.map((kw, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 rounded-full bg-edu-orange/15 text-edu-orange border border-edu-orange/30 text-xs font-semibold"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Marking Scheme Points */}
                  {currentQ.expectedPoints && currentQ.expectedPoints.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-widest text-edu-teal flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Marking Scheme Breakdown
                      </div>
                      <ul className="space-y-1.5">
                        {currentQ.expectedPoints.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <span className="text-edu-teal font-bold">•</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Marking Guidance */}
                  {currentQ.markingGuidance && (
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-muted-foreground">
                      <strong className="text-foreground">Examiner Note: </strong>
                      {currentQ.markingGuidance}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Navigation controls */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <button
                  onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
                  disabled={activeTab === 0}
                  className="px-4 py-2 rounded-xl glass hover:bg-white/10 disabled:opacity-30 text-xs font-semibold"
                >
                  ← Previous Question
                </button>

                {activeTab < questions.length - 1 ? (
                  <button
                    onClick={() => setActiveTab((prev) => prev + 1)}
                    className="px-5 py-2 rounded-xl bg-edu-purple text-white font-semibold text-xs hover:opacity-90"
                  >
                    Next Question →
                  </button>
                ) : (
                  <Link href={`${baseUrl}/diagram${urlSuffix}`}>
                    <button className="px-6 py-2 rounded-xl bg-gradient-to-r from-edu-cyan to-edu-blue text-white font-semibold text-xs glow-cyan">
                      Next: Diagram Practice →
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
