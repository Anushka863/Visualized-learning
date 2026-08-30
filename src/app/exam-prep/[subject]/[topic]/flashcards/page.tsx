"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
  Sparkles,
  Trophy,
  RefreshCw,
  HelpCircle,
  Award
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  category?: string;
  difficulty?: "easy" | "medium" | "hard";
}

export default function FlashcardsPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [masteredCards, setMasteredCards] = useState<Set<string>>(new Set());
  const [practiceCards, setPracticeCards] = useState<Set<string>>(new Set());
  const [sessionFinished, setSessionFinished] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);

  const fetchCards = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "flashcards",
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate flashcards");
      
      const rawCards = Array.isArray(json.data) ? json.data : (json.data?.flashcards || []);
      if (rawCards.length === 0) {
        throw new Error("No flashcards returned");
      }
      setCards(rawCards);
      setCurrentIndex(0);
      setIsFlipped(false);
      setMasteredCards(new Set());
      setPracticeCards(new Set());
      setSessionFinished(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load flashcards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishSession();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleKnowIt = () => {
    const currentCard = cards[currentIndex];
    if (!currentCard) return;

    const newMastered = new Set(masteredCards);
    newMastered.add(currentCard.id);
    setMasteredCards(newMastered);

    const newPractice = new Set(practiceCards);
    newPractice.delete(currentCard.id);
    setPracticeCards(newPractice);

    handleNext();
  };

  const handleNeedPractice = () => {
    const currentCard = cards[currentIndex];
    if (!currentCard) return;

    const newPractice = new Set(practiceCards);
    newPractice.add(currentCard.id);
    setPracticeCards(newPractice);

    const newMastered = new Set(masteredCards);
    newMastered.delete(currentCard.id);
    setMasteredCards(newMastered);

    handleNext();
  };

  const finishSession = async () => {
    setSessionFinished(true);
    const xp = addXP(XP_AWARDS.flashcardsCompleted);
    setXpAwarded(true);

    const masteredCount = masteredCards.size;
    const needPracticeCount = practiceCards.size;
    const totalCount = cards.length;
    const progressPct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 100;

    await saveProgress({
      flashcardProgress: progressPct,
      flashcardMastery: masteredCount,
      flashcardKnown: masteredCount,
      flashcardNeedPractice: needPracticeCount,
      flashcardTotal: totalCount,
      xpEarned: progress.xpEarned + xp,
    } as Parameters<typeof saveProgress>[0]);

    setTimeout(() => setXpAwarded(false), 4000);
  };

  const restartSession = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setMasteredCards(new Set());
    setPracticeCards(new Set());
    setSessionFinished(false);
  };

  const restartWithWeakCards = () => {
    const weakList = cards.filter((c) => practiceCards.has(c.id));
    if (weakList.length > 0) {
      setCards(weakList);
      setCurrentIndex(0);
      setIsFlipped(false);
      setMasteredCards(new Set());
      setPracticeCards(new Set());
      setSessionFinished(false);
    } else {
      restartSession();
    }
  };

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  const currentCard = cards[currentIndex];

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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-blue to-edu-cyan flex items-center justify-center glow-cyan">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Interactive Flashcards</h1>
                <p className="text-sm text-muted-foreground">
                  {topicName} · Class {classLevel} {subjectName}
                </p>
              </div>
            </div>

            {/* Counters */}
            {!loading && cards.length > 0 && !sessionFinished && (
              <div className="flex items-center gap-2 glass rounded-xl px-4 py-2 text-sm">
                <span className="text-muted-foreground">{currentIndex + 1} / {cards.length} completed</span>
                <span className="text-white/20">•</span>
                <span className="text-edu-teal font-medium">{masteredCards.size} mastered</span>
                <span className="text-white/20">•</span>
                <span className="text-edu-orange font-medium">{practiceCards.size} need practice</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-blue to-edu-cyan flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Generating Smart Flashcards...</p>
                <p className="text-muted-foreground text-sm">Crafting exam-style Q&A for {topicName}</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-cyan" />
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center border border-destructive/20">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={fetchCards}
              className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Flashcard Session Completed */}
        {sessionFinished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 md:p-12 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-edu-cyan to-edu-teal flex items-center justify-center mx-auto mb-6 glow-teal">
              <Award className="w-10 h-10 text-white" />
            </div>

            <h2 className="text-3xl font-bold mb-2">Flashcard Session Complete!</h2>
            <p className="text-muted-foreground mb-8">
              Great revision session. Here is your mastery breakdown:
            </p>

            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
              <div className="glass p-4 rounded-2xl border border-white/5">
                <div className="text-3xl font-bold text-edu-cyan">{cards.length}</div>
                <div className="text-xs text-muted-foreground mt-1">Total Cards</div>
              </div>
              <div className="glass p-4 rounded-2xl border border-edu-teal/30">
                <div className="text-3xl font-bold text-edu-teal">{masteredCards.size}</div>
                <div className="text-xs text-muted-foreground mt-1">Mastered</div>
              </div>
              <div className="glass p-4 rounded-2xl border border-edu-orange/30">
                <div className="text-3xl font-bold text-edu-orange">{practiceCards.size}</div>
                <div className="text-xs text-muted-foreground mt-1">Needs Practice</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={restartSession}
                className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-white/10 text-foreground transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Restart All
              </button>

              {practiceCards.size > 0 && (
                <button
                  onClick={restartWithWeakCards}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-edu-orange/20 text-edu-orange hover:bg-edu-orange/30 transition-all font-medium"
                >
                  <RefreshCw className="w-4 h-4" /> Practice Weak Cards ({practiceCards.size})
                </button>
              )}

              <Link href={`${baseUrl}/mindmap${urlSuffix}`}>
                <button className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white font-semibold glow-purple hover:opacity-90">
                  Next: Mind Map <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Active Card Viewer */}
        {!loading && !sessionFinished && currentCard && (
          <div className="space-y-6">
            {/* Progress Bar */}
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-edu-blue to-edu-cyan h-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
              />
            </div>

            {/* 3D Flip Card Container */}
            <div
              className="w-full min-h-[340px] perspective-1000 cursor-pointer select-none"
              onClick={handleFlip}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                className="w-full h-full relative rounded-3xl preserve-3d"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* FRONT FACE */}
                <div
                  className={`w-full min-h-[340px] glass rounded-3xl p-8 flex flex-col justify-between border ${
                    isFlipped ? "pointer-events-none" : ""
                  } border-white/10 hover:border-edu-cyan/40 transition-colors`}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-3 py-1 rounded-full bg-edu-blue/20 text-edu-blue font-semibold uppercase tracking-wider">
                      {currentCard.category || "Concept"}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" /> Click anywhere to flip
                    </span>
                  </div>

                  <div className="my-8 text-center">
                    <div className="text-xs uppercase tracking-widest text-muted-foreground mb-3">QUESTION</div>
                    <h3 className="text-xl md:text-2xl font-bold leading-relaxed">{currentCard.front}</h3>
                  </div>

                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Card {currentIndex + 1} of {cards.length}</span>
                    <span className="px-2 py-1 rounded bg-white/5 uppercase">{currentCard.difficulty || "medium"}</span>
                  </div>
                </div>

                {/* BACK FACE */}
                <div
                  className="w-full min-h-[340px] absolute inset-0 glass rounded-3xl p-8 flex flex-col justify-between border border-edu-teal/30 bg-edu-teal/5"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-3 py-1 rounded-full bg-edu-teal/20 text-edu-teal font-semibold uppercase tracking-wider">
                      Answer & Explanation
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" /> Click to flip back
                    </span>
                  </div>

                  <div className="my-6">
                    <div className="text-xs uppercase tracking-widest text-edu-teal mb-3 font-semibold">EXPLANATION</div>
                    <p className="text-base md:text-lg leading-relaxed text-foreground whitespace-pre-wrap">
                      {currentCard.back}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Card {currentIndex + 1} of {cards.length}</span>
                    <span className="text-edu-teal">Exam-focused keyword summary</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Action Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Navigation */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="p-3 rounded-xl glass hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
                  title="Previous Card"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleFlip}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl glass hover:bg-white/10 text-sm font-medium transition-all"
                >
                  <RotateCw className="w-4 h-4" /> Flip
                </button>
                <button
                  onClick={handleNext}
                  className="p-3 rounded-xl glass hover:bg-white/10 transition-all"
                  title="Next Card"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Know / Need Practice Buttons */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNeedPractice}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25 transition-all text-sm font-semibold"
                >
                  <HelpCircle className="w-4 h-4" /> Need Practice
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleKnowIt}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-edu-teal/20 text-edu-teal border border-edu-teal/40 hover:bg-edu-teal/30 transition-all text-sm font-semibold"
                >
                  <Check className="w-4 h-4" /> Know It
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
