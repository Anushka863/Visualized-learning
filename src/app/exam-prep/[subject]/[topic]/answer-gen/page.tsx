"use client";

import { useState, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Star,
  ChevronLeft,
  Copy,
  Sparkles,
  RefreshCw,
  Lightbulb,
  Brain,
  Zap,
  Check,
  Award,
  Send,
  HelpCircle
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";

interface GeneratedAnswer {
  question: string;
  marks: number;
  answer: string;
  wordCount?: number;
  keyPoints?: string[];
  memoryTrick?: string;
  simplifiedExplanation?: string;
}

export default function AnswerGeneratorPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [questionInput, setQuestionInput] = useState(`Explain the process of ${topicName}.`);
  const [selectedMarks, setSelectedMarks] = useState<number>(3);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedData, setGeneratedData] = useState<GeneratedAnswer | null>(null);

  const [copied, setCopied] = useState(false);
  const [activeSubView, setActiveSubView] = useState<"standard" | "simplified" | "memoryTrick">("standard");

  const handleGenerate = async () => {
    if (!questionInput.trim()) return;
    setLoading(true);
    setError("");
    setGeneratedData(null);
    setActiveSubView("standard");

    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "exam-answer",
          classLevel,
          subject: subjectName,
          topic: topicName,
          question: questionInput.trim(),
          marks: selectedMarks,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate answer");

      const data = json.data as GeneratedAnswer;
      setGeneratedData(data);

      const xp = addXP(5);
      saveProgress({
        xpEarned: (progress.xpEarned || 0) + xp,
      } as Parameters<typeof saveProgress>[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const copyAnswer = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-orange to-edu-teal flex items-center justify-center glow-cyan">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AI Exam Answer Generator</h1>
              <p className="text-sm text-muted-foreground">
                Get perfectly structured CBSE answers tailored to 1M, 2M, 3M, or 5M marking standards
              </p>
            </div>
          </div>
        </motion.div>

        {/* Input & Marks Selector Box */}
        <div className="glass rounded-3xl p-8 border border-white/10 space-y-6 mb-8">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Enter Science Question / Concept Prompt:
            </label>
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="e.g. Explain double circulation in human beings."
              className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-foreground text-sm focus:outline-none focus:border-edu-orange transition-all"
            />
          </div>

          {/* Marks Selector */}
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground mb-2.5 block">
              Expected Examination Marks:
            </label>
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 5].map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMarks(m)}
                  className={`py-3 rounded-2xl font-bold text-sm transition-all border ${
                    selectedMarks === m
                      ? "bg-edu-orange text-black border-edu-orange shadow-lg shadow-edu-orange/20"
                      : "glass hover:bg-white/10 border-transparent text-muted-foreground"
                  }`}
                >
                  {m} Mark{m > 1 ? "s" : ""}
                </button>
              ))}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!questionInput.trim() || loading}
            onClick={handleGenerate}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-edu-orange to-edu-teal text-white font-bold text-sm flex items-center justify-center gap-2 glow-cyan disabled:opacity-40"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Structuring Answer...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate {selectedMarks}-Mark Answer (+5 XP)
              </>
            )}
          </motion.button>
        </div>

        {/* Error */}
        {error && (
          <div className="glass rounded-3xl p-6 border border-destructive/30 text-destructive text-sm mb-6 text-center">
            {error}
          </div>
        )}

        {/* Generated Answer Display */}
        <AnimatePresence>
          {generatedData && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-8 border border-edu-orange/30 space-y-6"
            >
              {/* Header & Sub-Views */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-t-0 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-edu-orange/20 text-edu-orange font-bold">
                    {generatedData.marks} Marks Standard
                  </span>
                  <span className="text-xs text-muted-foreground">Class {classLevel} CBSE Model</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveSubView("standard")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activeSubView === "standard" ? "bg-white/20 text-white" : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    Full Answer
                  </button>
                  {generatedData.simplifiedExplanation && (
                    <button
                      onClick={() => setActiveSubView("simplified")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        activeSubView === "simplified" ? "bg-edu-cyan/20 text-edu-cyan" : "text-muted-foreground hover:text-white"
                      }`}
                    >
                      Simplify
                    </button>
                  )}
                  {generatedData.memoryTrick && (
                    <button
                      onClick={() => setActiveSubView("memoryTrick")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        activeSubView === "memoryTrick" ? "bg-edu-teal/20 text-edu-teal" : "text-muted-foreground hover:text-white"
                      }`}
                    >
                      Memory Trick
                    </button>
                  )}
                </div>
              </div>

              {/* View Content */}
              {activeSubView === "standard" && (
                <div className="space-y-4">
                  <div className="text-base leading-relaxed text-foreground whitespace-pre-wrap">
                    {generatedData.answer}
                  </div>

                  {generatedData.keyPoints && generatedData.keyPoints.length > 0 && (
                    <div className="pt-4 border-t border-white/5">
                      <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                        Essential Key Points:
                      </div>
                      <ul className="space-y-1">
                        {generatedData.keyPoints.map((kp, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-edu-cyan">
                            <span>•</span>
                            <span>{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeSubView === "simplified" && (
                <div className="p-4 rounded-2xl bg-edu-cyan/10 border border-edu-cyan/20 text-sm leading-relaxed text-foreground">
                  <div className="font-bold text-xs uppercase text-edu-cyan mb-2">Simplified Concept Breakdown</div>
                  {generatedData.simplifiedExplanation}
                </div>
              )}

              {activeSubView === "memoryTrick" && (
                <div className="p-4 rounded-2xl bg-edu-teal/10 border border-edu-teal/20 text-sm leading-relaxed text-foreground">
                  <div className="font-bold text-xs uppercase text-edu-teal mb-2">Mnemonic / Recall Strategy</div>
                  {generatedData.memoryTrick}
                </div>
              )}

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <button
                  onClick={() => copyAnswer(generatedData.answer)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-muted-foreground hover:text-white transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Copied to Clipboard!" : "Copy Model Answer"}
                </button>

                <div className="text-xs text-muted-foreground">
                  Adheres to expected word count for {generatedData.marks} mark(s)
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
