"use client";

import { useState, useEffect, use } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileText, CreditCard, Network, Zap, Brain, ClipboardCheck,
  ScrollText, PenTool, MessageSquare, Glasses, View,
  Trophy, Target, TrendingUp, ChevronRight, ArrowLeft,
  Sparkles, RefreshCw, Star
} from "lucide-react";
import { useStudent, useTopicProgress } from "../../hooks/useExamPrep";

interface ModuleCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  href: string;
  xp: number;
  progressKey: keyof {
    notesProgress: number; flashcardProgress: number; mindMapProgress: number;
    revisionProgress: number; HOTSScore: number; practiceScore: number;
    PYQScore: number; diagramScore: number;
  };
  isNew?: boolean;
}

function CircularProgress({ value, size = 120 }: { value: number; size?: number }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="url(#progressGrad)" strokeWidth="8"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6c5ce7" />
            <stop offset="100%" stopColor="#00cec9" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold gradient-text">{Math.round(value)}%</div>
        <div className="text-xs text-muted-foreground">Complete</div>
      </div>
    </div>
  );
}

export default function TopicDashboard({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const { student, loaded } = useStudent();

  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { progress, loading, saveProgress } = useTopicProgress(
    student,
    resolvedParams.subject,
    topicName
  );

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  const modules: ModuleCard[] = [
    {
      id: "notes", title: "AI Short Notes", description: "5-min & detailed notes with key concepts, formulas, and exam tips",
      icon: FileText, color: "from-edu-purple to-edu-blue", href: `${baseUrl}/notes${urlSuffix}`,
      xp: 5, progressKey: "notesProgress",
    },
    {
      id: "flashcards", title: "Flashcards", description: "Flip cards with Know It / Need Practice tracking",
      icon: CreditCard, color: "from-edu-blue to-edu-cyan", href: `${baseUrl}/flashcards${urlSuffix}`,
      xp: 10, progressKey: "flashcardProgress",
    },
    {
      id: "mindmap", title: "Mind Map", description: "Interactive visual map — click nodes to explore concepts",
      icon: Network, color: "from-edu-cyan to-edu-teal", href: `${baseUrl}/mindmap${urlSuffix}`,
      xp: 10, progressKey: "mindMapProgress",
    },
    {
      id: "revision", title: "Quick Revision", description: "5-minute slide-based revision of all key points",
      icon: Zap, color: "from-edu-teal to-edu-green", href: `${baseUrl}/revision${urlSuffix}`,
      xp: 15, progressKey: "revisionProgress",
    },
    {
      id: "hots", title: "HOTS Challenge", description: "Higher order thinking — answer & get AI evaluation",
      icon: Brain, color: "from-edu-orange to-edu-pink", href: `${baseUrl}/hots${urlSuffix}`,
      xp: 20, progressKey: "HOTSScore", isNew: true,
    },
    {
      id: "practice", title: "Practice Test", description: "Full exam interface: timer, palette, MCQ, Assertion-Reason",
      icon: ClipboardCheck, color: "from-edu-pink to-edu-purple", href: `${baseUrl}/practice${urlSuffix}`,
      xp: 25, progressKey: "practiceScore",
    },
    {
      id: "pyq", title: "PYQ-Style Practice", description: "CBSE-pattern 1/2/3/5 mark questions with model answers",
      icon: ScrollText, color: "from-edu-purple to-edu-orange", href: `${baseUrl}/pyq${urlSuffix}`,
      xp: 15, progressKey: "PYQScore",
    },
    {
      id: "diagram", title: "Diagram Practice", description: "Label diagrams, identify parts, drag-and-drop exercises",
      icon: PenTool, color: "from-edu-cyan to-edu-blue", href: `${baseUrl}/diagram${urlSuffix}`,
      xp: 10, progressKey: "diagramScore",
    },
    {
      id: "doubt", title: "Ask EduChat", description: "AI doubt solving — context-aware answers for this topic",
      icon: MessageSquare, color: "from-edu-teal to-edu-purple", href: `${baseUrl}/doubt${urlSuffix}`,
      xp: 5, progressKey: "notesProgress",
    },
    {
      id: "answer-gen", title: "Answer Generator", description: "Generate 1/2/3/5 mark exam answers for any question",
      icon: Star, color: "from-edu-orange to-edu-teal", href: `${baseUrl}/answer-gen${urlSuffix}`,
      xp: 5, progressKey: "notesProgress",
    },
  ];

  const getProgressValue = (key: string): number => {
    return (progress as Record<string, number>)[key] ?? 0;
  };

  const xpTotal = progress.xpEarned;
  const completionPct = progress.completionPercentage;

  // Weak topic detection based on scores
  const weakAreas = [
    { name: "HOTS", score: progress.HOTSScore },
    { name: "Practice Test", score: progress.practiceScore },
    { name: "PYQ-Style", score: progress.PYQScore },
    { name: "Diagrams", score: progress.diagramScore },
  ].filter((a) => a.score > 0 && a.score < 60);

  if (!loaded) {
    return (
      <main className="min-h-screen pt-24 flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Loading...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-20 pb-16">
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Back + Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-6 text-sm text-muted-foreground"
        >
          <Link href="/exam-prep" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Exam Prep
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>{subjectName}</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">{topicName}</span>
        </motion.div>

        {/* Topic Header + Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-start md:items-center gap-6"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs px-2 py-1 rounded-full bg-edu-purple/20 text-edu-purple font-medium">
                Class {classLevel}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-edu-cyan/20 text-edu-cyan font-medium">
                {subjectName}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {topicName}
            </h1>
            {student && (
              <p className="text-muted-foreground">
                Welcome back, <span className="text-foreground font-medium">{student.name}</span>!{" "}
                {completionPct === 0
                  ? "Start learning below."
                  : completionPct >= 100
                  ? "🎉 Topic Mastered!"
                  : `${Math.round(completionPct)}% complete — keep going!`}
              </p>
            )}

            {/* XP bar */}
            <div className="flex items-center gap-3 mt-4">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-edu-orange" />
                <span className="text-sm font-semibold text-edu-orange">{xpTotal} XP earned</span>
              </div>
              {weakAreas.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-destructive" />
                  <span className="text-sm text-destructive">{weakAreas.map((a) => a.name).join(", ")} needs revision</span>
                </div>
              )}
            </div>
          </div>

          {/* Circular Progress */}
          <div className="flex flex-col items-center gap-2">
            {loading ? (
              <div className="w-[120px] h-[120px] flex items-center justify-center">
                <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <CircularProgress value={completionPct} size={120} />
            )}
            {completionPct >= 100 && (
              <span className="text-xs px-3 py-1 rounded-full bg-edu-teal/20 text-edu-teal font-semibold">
                🎉 MASTERED
              </span>
            )}
          </div>
        </motion.div>

        {/* AR / VR Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-3 mb-8"
        >
          <Link href="/ar">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="glass rounded-2xl p-4 flex items-center gap-4 hover:bg-white/5 border border-edu-purple/20 hover:border-edu-purple/50 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-edu-purple to-edu-blue flex items-center justify-center glow-purple">
                <Glasses className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-semibold">Explore in AR</div>
                <div className="text-xs text-muted-foreground">3D model for {topicName}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
            </motion.div>
          </Link>

          <Link href="/vr">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="glass rounded-2xl p-4 flex items-center gap-4 hover:bg-white/5 border border-edu-cyan/20 hover:border-edu-cyan/50 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-edu-cyan to-edu-teal flex items-center justify-center glow-cyan">
                <View className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-semibold">Enter VR Lab</div>
                <div className="text-xs text-muted-foreground">Immersive {topicName} simulation</div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
            </motion.div>
          </Link>
        </motion.div>

        {/* Modules Grid */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-edu-cyan" />
            Learning Modules
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {modules.map((mod, i) => {
              const prog = getProgressValue(mod.progressKey);
              const isCompleted = prog >= 80;

              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link href={mod.href}>
                    <motion.div
                      whileHover={{ scale: 1.03, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`glass rounded-2xl p-5 flex flex-col gap-3 hover:bg-white/5 border transition-all cursor-pointer h-full ${
                        isCompleted
                          ? "border-edu-teal/40"
                          : "border-transparent hover:border-white/10"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${mod.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                          <mod.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {mod.isNew && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-edu-orange/20 text-edu-orange font-medium">NEW</span>
                          )}
                          {isCompleted && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-edu-teal/20 text-edu-teal">✓ Done</span>
                          )}
                          <span className="text-xs text-edu-orange font-medium">+{mod.xp} XP</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-1">{mod.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{mod.description}</p>
                      </div>

                      {/* Mini progress bar */}
                      {["notes", "flashcards", "mindmap", "revision", "hots", "practice", "pyq", "diagram"].includes(mod.id) && (
                        <div className="mt-auto">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>Progress</span>
                            <span>{Math.round(prog)}%</span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${prog}%` }}
                              transition={{ duration: 1, delay: i * 0.06 + 0.3 }}
                              className={`h-full rounded-full bg-gradient-to-r ${mod.color}`}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end">
                        <span className="text-xs text-muted-foreground flex items-center gap-1 group-hover:text-edu-cyan">
                          Start <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Weak Topic / Personalized Revision */}
        {weakAreas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass rounded-2xl p-6 border border-destructive/20"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-destructive" />
              <h3 className="font-bold text-lg">Weak Areas Detected</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {weakAreas.map((area) => (
                <div key={area.name} className="flex items-center justify-between p-3 rounded-xl bg-destructive/5 border border-destructive/10">
                  <div>
                    <span className="font-medium">{area.name}</span>
                    <div className="text-sm text-muted-foreground">Score: {area.score}%</div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`${baseUrl}/hots${urlSuffix}`}>
                      <button className="text-xs px-3 py-1.5 rounded-lg bg-edu-purple/20 text-edu-purple hover:bg-edu-purple/30 transition-colors">
                        HOTS
                      </button>
                    </Link>
                    <Link href={`${baseUrl}/flashcards${urlSuffix}`}>
                      <button className="text-xs px-3 py-1.5 rounded-lg bg-edu-cyan/20 text-edu-cyan hover:bg-edu-cyan/30 transition-colors">
                        Revise
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </main>
  );
}
