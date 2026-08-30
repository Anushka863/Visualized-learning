"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Flag,
  RotateCcw,
  Sparkles,
  RefreshCw,
  Award,
  AlertCircle,
  HelpCircle,
  Send,
  Eye
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface PracticeQuestion {
  id: string;
  type: string;
  question: string;
  context?: string;
  options: string[];
  assertion?: string;
  reason?: string;
  correctAnswer: number;
  explanation: string;
  difficulty?: string;
  marks?: number;
}

type QuestionCount = 10 | 20 | 30;
type Difficulty = "easy" | "medium" | "hard" | "mixed";

export default function PracticeTestPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  // Test setup
  const [testStarted, setTestStarted] = useState(false);
  const [questionCount, setQuestionCount] = useState<QuestionCount>(10);
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Test state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 mins default
  const [timerActive, setTimerActive] = useState(false);

  // Submitted test results
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);

  const startTest = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "practice",
          classLevel,
          subject: subjectName,
          topic: topicName,
          count: questionCount,
          difficulty,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate practice test");

      const rawQuestions = Array.isArray(json.data) ? json.data : (json.data?.questions || []);
      if (rawQuestions.length === 0) throw new Error("No questions returned");

      setQuestions(rawQuestions);
      setCurrentIndex(0);
      setAnswers({});
      setFlagged(new Set());
      const totalSecs = questionCount * 60; // 1 min per question
      setTimeRemaining(totalSecs);
      setTestStarted(true);
      setTimerActive(true);
      setTestSubmitted(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to launch practice test");
    } finally {
      setLoading(false);
    }
  };

  // Timer
  useEffect(() => {
    if (!timerActive || testSubmitted) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerActive, testSubmitted]);

  const handleSelectOption = (optionIndex: number) => {
    if (testSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  };

  const handleClearAnswer = () => {
    if (testSubmitted) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentIndex];
      return next;
    });
  };

  const handleToggleFlag = () => {
    const newFlagged = new Set(flagged);
    if (newFlagged.has(currentIndex)) {
      newFlagged.delete(currentIndex);
    } else {
      newFlagged.add(currentIndex);
    }
    setFlagged(newFlagged);
  };

  const handleSubmitTest = async () => {
    setTimerActive(false);
    setTestSubmitted(true);

    const totalSecs = questionCount * 60;
    const taken = totalSecs - timeRemaining;
    setTimeTaken(taken);

    // Calculate score
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const xp = addXP(XP_AWARDS.practiceCompleted);

    // Save to database
    await saveProgress({
      practiceScore: accuracy,
      xpEarned: progress.xpEarned + xp,
      timeSpent: (progress.timeSpent || 0) + taken,
    } as Parameters<typeof saveProgress>[0]);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  // Result metrics
  const totalQuestions = questions.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  if (testSubmitted) {
    questions.forEach((q, idx) => {
      if (answers[idx] === undefined) {
        unattemptedCount++;
      } else if (answers[idx] === q.correctAnswer) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });
  }
  const accuracyPct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const currentQ = questions[currentIndex];

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  return (
    <main className="min-h-screen pt-20 pb-16">
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-pink to-edu-purple flex items-center justify-center glow-purple">
                <ClipboardCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Standard Practice Test</h1>
                <p className="text-sm text-muted-foreground">
                  Simulated CBSE examination paper for {topicName} · Class {classLevel}
                </p>
              </div>
            </div>

            {testStarted && !testSubmitted && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 glass rounded-xl px-4 py-2 text-sm font-semibold text-edu-orange">
                  <Clock className="w-4 h-4 text-edu-orange animate-pulse" />
                  <span>{formatTimer(timeRemaining)}</span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitTest}
                  className="px-5 py-2 rounded-xl bg-edu-teal text-white font-semibold text-xs flex items-center gap-1.5 glow-teal"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Test
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Configuration State (Before Start) */}
        {!testStarted && !loading && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-3xl p-8 max-w-xl mx-auto space-y-6">
            <h2 className="text-xl font-bold text-center">Configure Your Test</h2>

            {/* Question Count Selector */}
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground mb-3 block">
                Number of Questions
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[10, 20, 30].map((num) => (
                  <button
                    key={num}
                    onClick={() => setQuestionCount(num as QuestionCount)}
                    className={`py-3 rounded-2xl font-bold text-sm transition-all border ${
                      questionCount === num
                        ? "bg-edu-purple text-white border-edu-purple shadow-lg shadow-edu-purple/30"
                        : "glass hover:bg-white/10 border-transparent text-muted-foreground"
                    }`}
                  >
                    {num} Questions
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground mb-3 block">
                Difficulty Level
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(["easy", "medium", "hard", "mixed"] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`py-2.5 rounded-xl font-semibold text-xs capitalize transition-all border ${
                      difficulty === diff
                        ? "bg-edu-cyan text-black border-edu-cyan font-bold"
                        : "glass hover:bg-white/10 border-transparent text-muted-foreground"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive">
                {error}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={startTest}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white font-bold text-sm flex items-center justify-center gap-2 glow-purple"
            >
              <ClipboardCheck className="w-4 h-4" /> Start Examination Paper
            </motion.button>
          </motion.div>
        )}

        {/* Loading Test Generation */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-pink to-edu-purple flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Compiling Practice Paper...</p>
                <p className="text-muted-foreground text-sm">Generating {questionCount} balanced examination questions</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-purple" />
            </div>
          </motion.div>
        )}

        {/* Active Test Interface (Split 2-Column with Question Palette) */}
        {testStarted && !testSubmitted && currentQ && (
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Main Question Box (3 cols) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="glass rounded-3xl p-6 md:p-8 border border-white/10 min-h-[420px] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-3 py-1 rounded-full bg-edu-purple/20 text-edu-purple font-semibold">
                        Question {currentIndex + 1} of {questions.length}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/5 uppercase text-muted-foreground">
                        {currentQ.type || "MCQ"}
                      </span>
                    </div>

                    <button
                      onClick={handleToggleFlag}
                      className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full transition-all ${
                        flagged.has(currentIndex)
                          ? "bg-edu-orange text-black font-semibold"
                          : "glass hover:bg-white/10 text-muted-foreground"
                      }`}
                    >
                      <Flag className="w-3 h-3" />
                      {flagged.has(currentIndex) ? "Marked for Review" : "Mark for Review"}
                    </button>
                  </div>

                  {/* Question Assertion & Reason if present */}
                  {currentQ.assertion && (
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-4 space-y-2 text-sm leading-relaxed">
                      <div><strong className="text-edu-cyan">Assertion (A):</strong> {currentQ.assertion}</div>
                      <div><strong className="text-edu-teal">Reason (R):</strong> {currentQ.reason}</div>
                    </div>
                  )}

                  {/* Context for Case study */}
                  {currentQ.context && (
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-4 text-xs text-muted-foreground italic leading-relaxed">
                      {currentQ.context}
                    </div>
                  )}

                  <h2 className="text-lg md:text-xl font-semibold mb-6 text-foreground leading-relaxed">
                    {currentQ.question}
                  </h2>

                  {/* Options */}
                  <div className="space-y-3">
                    {currentQ.options.map((opt, optIdx) => {
                      const isChosen = answers[currentIndex] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(optIdx)}
                          className={`w-full text-left p-4 rounded-2xl text-sm transition-all border flex items-center justify-between ${
                            isChosen
                              ? "bg-edu-purple/20 border-edu-purple text-white shadow-lg shadow-edu-purple/10"
                              : "glass hover:bg-white/5 border-transparent text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <span>{opt}</span>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                              isChosen
                                ? "border-edu-purple bg-edu-purple text-white"
                                : "border-white/20 text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Actions */}
                <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-6">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
                      disabled={currentIndex === 0}
                      className="px-4 py-2 rounded-xl glass hover:bg-white/10 disabled:opacity-30 text-xs font-semibold"
                    >
                      ← Previous
                    </button>

                    <button
                      onClick={handleClearAnswer}
                      disabled={answers[currentIndex] === undefined}
                      className="px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-destructive transition-colors disabled:opacity-30"
                    >
                      Clear Answer
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      if (currentIndex < questions.length - 1) {
                        setCurrentIndex((idx) => idx + 1);
                      }
                    }}
                    disabled={currentIndex === questions.length - 1}
                    className="px-5 py-2 rounded-xl bg-edu-purple text-white font-semibold text-xs disabled:opacity-30 hover:opacity-90 transition-all"
                  >
                    Next Question →
                  </button>
                </div>
              </div>
            </div>

            {/* Question Palette Sidebar (1 col) */}
            <div className="glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Question Palette
              </div>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, i) => {
                  const isCurrent = currentIndex === i;
                  const isAnswered = answers[i] !== undefined;
                  const isFlag = flagged.has(i);

                  let btnBg = "bg-white/5 text-muted-foreground border-transparent";
                  if (isFlag) btnBg = "bg-edu-orange/30 border-edu-orange text-edu-orange font-bold";
                  else if (isAnswered) btnBg = "bg-edu-teal/20 border-edu-teal text-edu-teal font-bold";

                  return (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      className={`h-9 rounded-xl text-xs font-semibold border flex items-center justify-center transition-all ${btnBg} ${
                        isCurrent ? "ring-2 ring-white" : ""
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-white/5 space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-edu-teal/30 border border-edu-teal" />
                  <span>Answered ({Object.keys(answers).length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-edu-orange/30 border border-edu-orange" />
                  <span>Flagged for Review ({flagged.size})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-white/10" />
                  <span>Unanswered ({questions.length - Object.keys(answers).length})</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Post-Submission Test Report & Detailed Solutions */}
        {testSubmitted && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* Scorecard Banner */}
            <div className="glass rounded-3xl p-8 border border-edu-purple/30 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-edu-purple to-edu-cyan flex flex-col items-center justify-center text-white glow-purple">
                  <span className="text-3xl font-extrabold">{accuracyPct}%</span>
                  <span className="text-[10px] uppercase font-semibold">Accuracy</span>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">EXAM PERFORMANCE</div>
                  <h2 className="text-2xl font-bold">
                    {accuracyPct >= 80 ? "🎉 Outstanding Performance!" : accuracyPct >= 50 ? "👍 Good Attempt!" : "📚 Needs More Practice"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Completed in {Math.floor(timeTaken / 60)}m {timeTaken % 60}s · Earned +{XP_AWARDS.practiceCompleted} XP
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setTestStarted(false)}
                  className="px-5 py-2.5 rounded-xl glass hover:bg-white/10 text-xs font-semibold"
                >
                  Configure New Test
                </button>
                <Link href={`${baseUrl}/pyq${urlSuffix}`}>
                  <button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-edu-purple to-edu-orange text-white font-semibold text-xs glow-purple">
                    Next: PYQ-Style Practice →
                  </button>
                </Link>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="glass rounded-2xl p-4 border border-edu-teal/20 text-center">
                <div className="text-2xl font-bold text-edu-teal">{correctCount}</div>
                <div className="text-xs text-muted-foreground mt-1">Correct Answers</div>
              </div>
              <div className="glass rounded-2xl p-4 border border-destructive/20 text-center">
                <div className="text-2xl font-bold text-destructive">{incorrectCount}</div>
                <div className="text-xs text-muted-foreground mt-1">Incorrect Answers</div>
              </div>
              <div className="glass rounded-2xl p-4 border border-white/5 text-center">
                <div className="text-2xl font-bold text-muted-foreground">{unattemptedCount}</div>
                <div className="text-xs text-muted-foreground mt-1">Unattempted</div>
              </div>
              <div className="glass rounded-2xl p-4 border border-edu-orange/20 text-center">
                <div className="text-2xl font-bold text-edu-orange">{formatTimer(timeTaken)}</div>
                <div className="text-xs text-muted-foreground mt-1">Time Spent</div>
              </div>
            </div>

            {/* Detailed Question Review List */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Eye className="w-5 h-5 text-edu-cyan" /> Question-by-Question Detailed Solutions
              </h3>

              {questions.map((q, idx) => {
                const userAns = answers[idx];
                const isCorrect = userAns === q.correctAnswer;
                const isUnanswered = userAns === undefined;

                return (
                  <div
                    key={q.id || idx}
                    className={`glass rounded-2xl p-6 border ${
                      isCorrect
                        ? "border-edu-teal/30 bg-edu-teal/5"
                        : isUnanswered
                        ? "border-white/10"
                        : "border-destructive/30 bg-destructive/5"
                    } space-y-3`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">Question {idx + 1}</span>
                      {isCorrect && <span className="text-edu-teal font-semibold">✓ Correct (+1 Mark)</span>}
                      {!isCorrect && !isUnanswered && <span className="text-destructive font-semibold">✗ Incorrect (0 Marks)</span>}
                      {isUnanswered && <span className="text-muted-foreground font-semibold">○ Unattempted</span>}
                    </div>

                    <div className="text-sm font-semibold text-foreground">{q.question}</div>

                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => {
                        const isCorrectOpt = oIdx === q.correctAnswer;
                        const isUserChosen = userAns === oIdx;

                        let optClass = "p-2.5 rounded-xl border border-transparent ";
                        if (isCorrectOpt) optClass += "bg-edu-teal/20 text-edu-teal border-edu-teal font-semibold";
                        else if (isUserChosen && !isCorrectOpt) optClass += "bg-destructive/20 text-destructive border-destructive font-semibold";
                        else optClass += "bg-white/5 text-muted-foreground";

                        return (
                          <div key={oIdx} className={optClass}>
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Explanation: </strong> {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
