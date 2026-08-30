"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Brain,
  ChevronLeft,
  ChevronRight,
  Send,
  Sparkles,
  RefreshCw,
  CheckCircle,
  XCircle,
  HelpCircle,
  Award,
  AlertCircle,
  Check,
  X,
  Target
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface HOTSQuestion {
  question: string;
  questionType: string;
  context?: string;
  expectedAnswer: string;
  keyPoints: string[];
  conceptTested: string;
  marks: number;
}

interface EvaluationResult {
  score: number;
  grade: string;
  yourAnswer: string;
  expectedAnswer: string;
  whatYouGotRight: string[];
  whatYouMissed: string[];
  conceptTested: string;
  howToImprove: string;
  markObtained: number;
  totalMarks: number;
}

export default function HOTSPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [hotsData, setHotsData] = useState<HOTSQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [studentAnswer, setStudentAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  const fetchHOTS = async () => {
    setLoading(true);
    setError("");
    setEvaluation(null);
    setStudentAnswer("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "hots",
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate HOTS question");

      const raw = json.data as HOTSQuestion;
      if (!raw || !raw.question) throw new Error("Invalid HOTS structure");
      setHotsData(raw);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load HOTS challenge");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHOTS();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmitAnswer = async () => {
    if (!studentAnswer.trim() || !hotsData) return;
    setEvaluating(true);
    try {
      const res = await fetch("/api/exam-prep/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: hotsData.question,
          studentAnswer: studentAnswer.trim(),
          expectedAnswer: hotsData.expectedAnswer,
          keyPoints: hotsData.keyPoints,
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Evaluation failed");

      const evalData = json.evaluation as EvaluationResult;
      setEvaluation(evalData);

      // Save score and progress
      const xp = addXP(XP_AWARDS.hotsCompleted);
      await saveProgress({
        HOTSScore: evalData.score,
        xpEarned: progress.xpEarned + xp,
      } as Parameters<typeof saveProgress>[0]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not evaluate answer. Please try again.");
    } finally {
      setEvaluating(false);
    }
  };

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  return (
    <main className="min-h-screen pt-20 pb-16">
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-orange to-edu-pink flex items-center justify-center glow-purple">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">HOTS Challenge</h1>
                <p className="text-sm text-muted-foreground">
                  Higher Order Thinking Skills · Application & Reasoning Evaluation
                </p>
              </div>
            </div>

            <button
              onClick={fetchHOTS}
              disabled={loading || evaluating}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Generate New Challenge
            </button>
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-orange to-edu-pink flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Synthesizing HOTS Scenario...</p>
                <p className="text-muted-foreground text-sm">Formulating deep analytical reasoning prompt for {topicName}</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-orange" />
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center border border-destructive/20">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={fetchHOTS}
              className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* HOTS Question + Answer Box */}
        {!loading && hotsData && !evaluation && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Question Card */}
            <div className="glass rounded-3xl p-8 border border-edu-orange/30">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs px-3 py-1 rounded-full bg-edu-orange/20 text-edu-orange font-semibold uppercase tracking-wider">
                  {hotsData.questionType || "Application / Reasoning"}
                </span>
                <span className="text-xs text-muted-foreground">5 Marks Question</span>
              </div>

              {hotsData.context && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-4 text-sm text-muted-foreground leading-relaxed italic">
                  &quot;{hotsData.context}&quot;
                </div>
              )}

              <h2 className="text-xl md:text-2xl font-bold leading-relaxed text-foreground mb-4">
                {hotsData.question}
              </h2>

              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-edu-cyan" />
                <span>Concept Tested: <strong className="text-foreground">{hotsData.conceptTested}</strong></span>
              </div>
            </div>

            {/* Answer Input */}
            <div className="glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-foreground">
                  Your Answer (Explain step-by-step with reasons):
                </label>
                <span className="text-xs text-muted-foreground">
                  {studentAnswer.split(/\s+/).filter(Boolean).length} words
                </span>
              </div>

              <textarea
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Type your reasoning here... Mention the biological/physical mechanism, cause-and-effect relationship, and final consequence."
                rows={7}
                className="w-full p-4 rounded-2xl bg-black/40 border border-white/10 text-foreground placeholder:text-muted-foreground/60 text-sm leading-relaxed focus:outline-none focus:border-edu-orange transition-all resize-none"
              />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-edu-orange" />
                  Evaluated by EduVerse AI on accuracy, terminology & depth
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={!studentAnswer.trim() || evaluating}
                  onClick={handleSubmitAnswer}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-edu-orange to-edu-pink text-white font-semibold flex items-center justify-center gap-2 glow-purple disabled:opacity-40 transition-all text-sm"
                >
                  {evaluating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Evaluating Answer...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit for AI Evaluation (+20 XP)
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* AI Evaluation Results Panel */}
        {evaluation && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
            {/* Score Banner */}
            <div className="glass rounded-3xl p-8 border border-edu-cyan/30 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div
                  className={`w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-extrabold ${
                    evaluation.score >= 75
                      ? "bg-edu-teal/20 text-edu-teal border border-edu-teal/40"
                      : evaluation.score >= 50
                      ? "bg-edu-orange/20 text-edu-orange border border-edu-orange/40"
                      : "bg-destructive/20 text-destructive border border-destructive/40"
                  }`}
                >
                  {evaluation.score}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">SCORE OBTAINED</div>
                  <h2 className="text-2xl font-bold gradient-text">{evaluation.grade} Assessment</h2>
                  <p className="text-xs text-muted-foreground">
                    Awarded {evaluation.markObtained || (evaluation.score / 20).toFixed(1)} / {evaluation.totalMarks || 5} Marks
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={fetchHOTS}
                  className="px-5 py-2.5 rounded-xl glass hover:bg-white/10 text-xs font-semibold"
                >
                  Try Another Question
                </button>
                <Link href={`${baseUrl}/practice${urlSuffix}`}>
                  <button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white font-semibold text-xs glow-purple">
                    Next: Practice Test →
                  </button>
                </Link>
              </div>
            </div>

            {/* Diagnostic Breakdown */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* What you got right */}
              <div className="glass rounded-3xl p-6 border border-edu-teal/20 space-y-3">
                <div className="flex items-center gap-2 text-edu-teal font-bold text-sm">
                  <CheckCircle className="w-5 h-5" /> What You Got Right
                </div>
                <ul className="space-y-2">
                  {evaluation.whatYouGotRight?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                      <span className="text-edu-teal font-bold mt-0.5">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                  {(!evaluation.whatYouGotRight || evaluation.whatYouGotRight.length === 0) && (
                    <li className="text-xs text-muted-foreground">No specific strengths captured.</li>
                  )}
                </ul>
              </div>

              {/* What you missed */}
              <div className="glass rounded-3xl p-6 border border-destructive/20 space-y-3">
                <div className="flex items-center gap-2 text-destructive font-bold text-sm">
                  <AlertCircle className="w-5 h-5" /> What You Missed / Can Improve
                </div>
                <ul className="space-y-2">
                  {evaluation.whatYouMissed?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                      <span className="text-destructive font-bold mt-0.5">✗</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Expected Model Answer */}
            <div className="glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs uppercase tracking-widest text-edu-cyan font-bold">
                Model Examination Answer
              </div>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {evaluation.expectedAnswer}
              </p>
            </div>

            {/* How to Improve Guidance */}
            {evaluation.howToImprove && (
              <div className="glass rounded-3xl p-6 border border-edu-purple/30 bg-edu-purple/5 space-y-2">
                <div className="flex items-center gap-2 text-edu-purple font-bold text-sm">
                  <Sparkles className="w-4 h-4" /> AI Examiner Advice
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {evaluation.howToImprove}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}
