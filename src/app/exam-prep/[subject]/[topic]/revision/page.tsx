"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  Sparkles,
  RefreshCw,
  Award,
  AlertTriangle,
  Flame,
  Bookmark
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface RevisionSlide {
  id: string;
  type: "fact" | "formula" | "process" | "diagram-note" | "keyword" | "mistake" | string;
  title: string;
  content: string;
  highlight?: string;
  formula?: string;
  keywords?: string[];
  examWarning?: string;
}

export default function QuickRevisionPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [slides, setSlides] = useState<RevisionSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  // Timer tracking (5 mins countdown)
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timerRunning, setTimerRunning] = useState(true);

  const fetchSlides = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "revision",
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate revision slides");

      const raw = Array.isArray(json.data) ? json.data : (json.data?.slides || []);
      if (raw.length === 0) {
        throw new Error("No revision slides generated");
      }
      setSlides(raw);
      setCurrentSlideIndex(0);
      setSessionFinished(false);
      setSecondsLeft(300);
      setTimerRunning(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load quick revision");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!timerRunning || sessionFinished) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, sessionFinished]);

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    } else {
      finishRevision();
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const finishRevision = async () => {
    setSessionFinished(true);
    setTimerRunning(false);
    const xp = addXP(XP_AWARDS.revisionCompleted);

    const timeSpentSeconds = 300 - secondsLeft;

    await saveProgress({
      revisionProgress: 100,
      timeSpent: (progress.timeSpent || 0) + timeSpentSeconds,
      xpEarned: progress.xpEarned + xp,
    } as Parameters<typeof saveProgress>[0]);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? "0" : ""}${remainingSecs}`;
  };

  const currentSlide = slides[currentSlideIndex];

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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-teal to-edu-green flex items-center justify-center glow-teal">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">5-Minute Quick Revision</h1>
                <p className="text-sm text-muted-foreground">
                  {topicName} · Class {classLevel} {subjectName}
                </p>
              </div>
            </div>

            {/* Timer Badge */}
            {!loading && !sessionFinished && (
              <div className="flex items-center gap-2 glass rounded-xl px-4 py-2 text-sm font-semibold text-edu-cyan">
                <Clock className="w-4 h-4 text-edu-cyan animate-pulse" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-teal to-edu-green flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Synthesizing Revision Deck...</p>
                <p className="text-muted-foreground text-sm">Curating high-yield exam takeaways for 5-minute recall</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-teal" />
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center border border-destructive/20">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={fetchSlides}
              className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Session Finished Card */}
        {sessionFinished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 md:p-12 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-edu-teal to-edu-green flex items-center justify-center mx-auto mb-6 glow-teal">
              <Award className="w-10 h-10 text-white" />
            </div>

            <h2 className="text-3xl font-bold mb-2">Revision Complete!</h2>
            <p className="text-muted-foreground mb-6">
              You refreshed all key concepts for <span className="text-foreground font-semibold">{topicName}</span>.
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-edu-teal/20 text-edu-teal font-semibold text-sm mb-8">
              <Sparkles className="w-4 h-4" /> +{XP_AWARDS.revisionCompleted} XP Awarded!
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={fetchSlides}
                className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-white/10 text-foreground transition-all"
              >
                <RefreshCw className="w-4 h-4" /> Revise Again
              </button>

              <Link href={`${baseUrl}/hots${urlSuffix}`}>
                <button className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-edu-orange to-edu-pink text-white font-semibold glow-purple hover:opacity-90">
                  Next: HOTS Challenge <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Active Revision Slide */}
        {!loading && !sessionFinished && currentSlide && (
          <div className="space-y-6">
            {/* Progress Bar */}
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-edu-teal to-edu-green h-full transition-all duration-300"
                style={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }}
              />
            </div>

            {/* Slide Box */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id || currentSlideIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="glass rounded-3xl p-8 md:p-10 border border-white/10 min-h-[360px] flex flex-col justify-between"
              >
                <div>
                  {/* Category Pill */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs px-3 py-1 rounded-full bg-edu-teal/20 text-edu-teal font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-3 h-3" />
                      {currentSlide.type || "Quick Concept"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Slide {currentSlideIndex + 1} of {slides.length}
                    </span>
                  </div>

                  <h2 className="text-2xl md:text-3xl font-bold mb-4 gradient-text">
                    {currentSlide.title}
                  </h2>

                  <p className="text-base md:text-lg text-foreground leading-relaxed whitespace-pre-wrap mb-6">
                    {currentSlide.content}
                  </p>

                  {/* Formula Callout */}
                  {currentSlide.formula && (
                    <div className="p-4 rounded-2xl bg-edu-orange/10 border border-edu-orange/30 mb-4 font-mono text-lg text-edu-orange font-bold">
                      {currentSlide.formula}
                    </div>
                  )}

                  {/* Highlight Callout */}
                  {currentSlide.highlight && (
                    <div className="p-4 rounded-2xl bg-edu-teal/10 border border-edu-teal/30 mb-4 text-sm text-edu-teal flex items-start gap-2.5">
                      <Flame className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">Key Takeaway: </span>
                        {currentSlide.highlight}
                      </div>
                    </div>
                  )}

                  {/* Common Exam Warning */}
                  {currentSlide.examWarning && (
                    <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30 mb-4 text-sm text-destructive flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">Watch Out (Exam Mistake): </span>
                        {currentSlide.examWarning}
                      </div>
                    </div>
                  )}

                  {/* Keywords Pills */}
                  {currentSlide.keywords && currentSlide.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {currentSlide.keywords.map((kw, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-muted-foreground">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Navigation */}
                <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-6">
                  <button
                    onClick={handlePrev}
                    disabled={currentSlideIndex === 0}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent text-sm transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-edu-teal to-edu-green text-white font-semibold text-sm hover:opacity-90 transition-all glow-teal"
                  >
                    {currentSlideIndex < slides.length - 1 ? (
                      <>
                        Next <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Finish Revision <CheckCircle className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}
