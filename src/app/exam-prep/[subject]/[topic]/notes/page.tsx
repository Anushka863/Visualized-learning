"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import {
  FileText, Zap, BookOpen, CheckCircle, RefreshCw, ChevronLeft,
  Sparkles, ArrowRight, Copy, Brain, Lightbulb, Scissors, Trophy
} from "lucide-react";
import Link from "next/link";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface NotesData {
  title: string;
  mode: string;
  definition: string;
  keyConcepts: { term: string; explanation: string }[];
  processes: { name: string; steps: string[] }[];
  formulas: { formula: string; meaning: string; unit: string }[];
  examples: string[];
  terminology: { term: string; meaning: string }[];
  commonMistakes: string[];
  examKeywords: string[];
  memoryTricks: string[];
}

type NoteMode = "5-minute" | "detailed";

export default function NotesPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [mode, setMode] = useState<NoteMode>("5-minute");
  const [notes, setNotes] = useState<NotesData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [marked, setMarked] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);
  const [aiAction, setAiAction] = useState<string | null>(null);
  const [modifiedContent, setModifiedContent] = useState<string>("");
  const [modifyLoading, setModifyLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (progress.notesProgress >= 80) setMarked(true);
  }, [progress.notesProgress]);

  const fetchNotes = async (noteMode: NoteMode) => {
    setLoading(true);
    setError("");
    setNotes(null);
    setModifiedContent("");
    setAiAction(null);
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "notes",
          classLevel,
          subject: subjectName,
          topic: topicName,
          mode: noteMode,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate notes");
      setNotes(json.data as NotesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate notes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleModeSwitch = (newMode: NoteMode) => {
    setMode(newMode);
    fetchNotes(newMode);
  };

  useEffect(() => {
    fetchNotes(mode);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMarkRevised = async () => {
    if (marked) return;
    setMarked(true);
    const xp = addXP(XP_AWARDS.notesCompleted);
    setXpAwarded(true);
    await saveProgress({
      notesProgress: 100,
      xpEarned: progress.xpEarned + xp,
      revisedAt: new Date() as unknown as Date,
    } as Parameters<typeof saveProgress>[0]);
    setTimeout(() => setXpAwarded(false), 3000);
  };

  const handleAIAction = async (action: string) => {
    if (!notes) return;
    setAiAction(action);
    setModifyLoading(true);
    setModifiedContent("");

    const actionPrompts: Record<string, string> = {
      simpler: `Explain "${topicName}" in very simple language for a Class ${classLevel} student. Use short sentences, simple words, and relatable examples. Keep it under 150 words.`,
      example: `Give 3 real-life examples that explain "${topicName}" for Class ${classLevel}. Make examples relatable to everyday life. Format as numbered list.`,
      "exam-answer": `Write a perfect 5-mark exam answer for "Explain ${topicName}" for Class ${classLevel}. Use CBSE format with bold headings, numbered points, and include a diagram hint if applicable.`,
      shorten: `Give the top 5 most important facts about "${topicName}" for Class ${classLevel} in exactly 5 bullet points. Each bullet max 15 words. Exam-critical only.`,
    };

    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "exam-answer",
          classLevel,
          subject: subjectName,
          topic: topicName,
          question: actionPrompts[action],
          marks: action === "exam-answer" ? 5 : 3,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      const d = json.data as { answer?: string; simplifiedExplanation?: string };
      setModifiedContent(d.answer || d.simplifiedExplanation || JSON.stringify(d));
    } catch {
      setModifiedContent("Could not generate content. Please try again.");
    } finally {
      setModifyLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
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
          <Link href={`${baseUrl}${urlSuffix}`} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ChevronLeft className="w-4 h-4" /> Back to {topicName}
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-purple to-edu-blue flex items-center justify-center glow-purple">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AI Short Notes</h1>
                <p className="text-sm text-muted-foreground">{topicName} · Class {classLevel} {subjectName}</p>
              </div>
            </div>

            {/* Mode toggle */}
            <div className="flex items-center gap-2 glass rounded-xl p-1">
              <button
                onClick={() => handleModeSwitch("5-minute")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === "5-minute" ? "bg-edu-purple text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Zap className="w-3.5 h-3.5" /> 5-Min Notes
              </button>
              <button
                onClick={() => handleModeSwitch("detailed")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === "detailed" ? "bg-edu-purple text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Detailed
              </button>
            </div>
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-purple to-edu-cyan flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Generating AI Notes...</p>
                <p className="text-muted-foreground text-sm">Tailoring content for Class {classLevel} {subjectName}</p>
              </div>
              <RefreshCw className="w-5 h-5 animate-spin text-edu-purple" />
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center border border-destructive/20">
            <p className="text-destructive mb-4">{error}</p>
            <button onClick={() => fetchNotes(mode)} className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90">
              Try Again
            </button>
          </motion.div>
        )}

        {/* Notes Content */}
        {notes && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

            {/* XP Toast */}
            <AnimatePresence>
              {xpAwarded && (
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-edu-teal/90 text-white font-semibold shadow-xl"
                >
                  <Trophy className="w-4 h-4" /> +{XP_AWARDS.notesCompleted} XP Earned!
                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Action Buttons */}
            <div className="flex flex-wrap gap-2">
              {[
                { key: "simpler", label: "Make Simpler", icon: Lightbulb },
                { key: "example", label: "Explain with Example", icon: Brain },
                { key: "exam-answer", label: "Exam Answer", icon: FileText },
                { key: "shorten", label: "Shorten", icon: Scissors },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => handleAIAction(key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    aiAction === key
                      ? "bg-edu-cyan text-black"
                      : "glass hover:bg-white/10 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Modified Content Panel */}
            <AnimatePresence>
              {(aiAction || modifyLoading) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="glass rounded-2xl p-5 border border-edu-cyan/30"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-edu-cyan font-semibold">
                      <Sparkles className="w-4 h-4" />
                      AI Response
                    </div>
                    {modifiedContent && (
                      <button onClick={() => copyToClipboard(modifiedContent)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                        <Copy className="w-3 h-3" /> {copied ? "Copied!" : "Copy"}
                      </button>
                    )}
                  </div>
                  {modifyLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <RefreshCw className="w-4 h-4 animate-spin" /> Generating...
                    </div>
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{modifiedContent}</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Definition */}
            <div className="glass rounded-2xl p-6 border border-edu-purple/20">
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-edu-purple/20 text-edu-purple text-xs flex items-center justify-center font-bold">📖</span>
                Definition
              </h2>
              <p className="text-foreground leading-relaxed">{notes.definition}</p>
            </div>

            {/* Key Concepts */}
            {notes.keyConcepts?.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span>🔑</span> Key Concepts
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {notes.keyConcepts.map((c, i) => (
                    <div key={i} className="p-4 rounded-xl bg-white/3 border border-white/5 hover:border-edu-purple/30 transition-colors">
                      <div className="font-semibold text-edu-cyan mb-1">{c.term}</div>
                      <div className="text-sm text-muted-foreground">{c.explanation}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Processes */}
            {notes.processes?.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span>⚙️</span> Processes & Steps
                </h2>
                <div className="space-y-4">
                  {notes.processes.map((p, i) => (
                    <div key={i}>
                      <h3 className="font-semibold text-edu-teal mb-2">{p.name}</h3>
                      <ol className="space-y-1">
                        {p.steps.map((step, j) => (
                          <li key={j} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <span className="w-5 h-5 rounded-full bg-edu-teal/20 text-edu-teal text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">{j + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formulas */}
            {notes.formulas?.length > 0 && (
              <div className="glass rounded-2xl p-6 border border-edu-orange/20">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span>📐</span> Formulas
                </h2>
                <div className="space-y-3">
                  {notes.formulas.map((f, i) => (
                    <div key={i} className="p-4 rounded-xl bg-edu-orange/5 border border-edu-orange/20">
                      <div className="font-mono text-lg font-bold text-edu-orange mb-1">{f.formula}</div>
                      <div className="text-sm text-muted-foreground">{f.meaning}</div>
                      {f.unit && <div className="text-xs text-edu-orange/70 mt-1">Unit: {f.unit}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Examples + Terminology in grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {notes.examples?.length > 0 && (
                <div className="glass rounded-2xl p-5">
                  <h2 className="font-bold mb-3 flex items-center gap-2"><span>💡</span> Examples</h2>
                  <ul className="space-y-2">
                    {notes.examples.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ArrowRight className="w-3 h-3 text-edu-cyan mt-1 flex-shrink-0" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {notes.terminology?.length > 0 && (
                <div className="glass rounded-2xl p-5">
                  <h2 className="font-bold mb-3 flex items-center gap-2"><span>📚</span> Terminology</h2>
                  <div className="space-y-2">
                    {notes.terminology.map((t, i) => (
                      <div key={i} className="text-sm">
                        <span className="font-semibold text-edu-purple">{t.term}: </span>
                        <span className="text-muted-foreground">{t.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Common Mistakes */}
            {notes.commonMistakes?.length > 0 && (
              <div className="glass rounded-2xl p-6 border border-destructive/20">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span>⚠️</span> Common Mistakes to Avoid
                </h2>
                <ul className="space-y-2">
                  {notes.commonMistakes.map((m, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-destructive font-bold mt-0.5">✗</span>
                      <span className="text-muted-foreground">{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Exam Keywords + Memory Tricks */}
            <div className="grid sm:grid-cols-2 gap-4">
              {notes.examKeywords?.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-edu-cyan/20">
                  <h2 className="font-bold mb-3 flex items-center gap-2"><span>🎯</span> Exam Keywords</h2>
                  <div className="flex flex-wrap gap-2">
                    {notes.examKeywords.map((k, i) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-edu-cyan/10 text-edu-cyan text-sm font-medium">{k}</span>
                    ))}
                  </div>
                </div>
              )}

              {notes.memoryTricks?.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-edu-teal/20">
                  <h2 className="font-bold mb-3 flex items-center gap-2"><span>🧠</span> Memory Tricks</h2>
                  <ul className="space-y-2">
                    {notes.memoryTricks.map((t, i) => (
                      <li key={i} className="text-sm text-muted-foreground">{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Mark as Revised */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-6 text-center"
            >
              {marked ? (
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle className="w-10 h-10 text-edu-teal" />
                  <div>
                    <p className="font-bold text-edu-teal text-lg">Notes Revised! ✓</p>
                    <p className="text-sm text-muted-foreground">+{XP_AWARDS.notesCompleted} XP awarded</p>
                  </div>
                  <Link href={`${baseUrl}/flashcards${urlSuffix}`}>
                    <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-edu-blue to-edu-cyan text-white font-medium hover:opacity-90">
                      Next: Flashcards <ArrowRight className="w-4 h-4" />
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <p className="text-muted-foreground">Done reading? Mark this topic as revised to earn XP!</p>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleMarkRevised}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white font-semibold glow-purple hover:opacity-90"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Mark as Revised (+{XP_AWARDS.notesCompleted} XP)
                  </motion.button>
                </div>
              )}
            </motion.div>

          </motion.div>
        )}
      </div>
    </main>
  );
}
