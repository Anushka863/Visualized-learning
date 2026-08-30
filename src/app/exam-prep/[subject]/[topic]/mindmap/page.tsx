"use client";

import { useState, useEffect, use, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Network,
  ChevronLeft,
  Sparkles,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CheckCircle2,
  HelpCircle,
  Trophy,
  ArrowRight,
  BookOpen,
  Check,
  X
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface MindMapNode {
  id: string;
  label: string;
  color?: string;
  explanation?: string;
  keyPoints?: string[];
  examTip?: string;
  children?: MindMapNode[];
}

interface NodeQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function MindMapPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [mindMapData, setMindMapData] = useState<MindMapNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedNode, setSelectedNode] = useState<MindMapNode | null>(null);
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());
  const [exploredNodes, setExploredNodes] = useState<Set<string>>(new Set());
  const [zoom, setZoom] = useState(1);

  // Micro-quiz state for node
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<NodeQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const fetchMindMap = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "mindmap",
          classLevel,
          subject: subjectName,
          topic: topicName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate mind map");

      const root = json.data?.root || json.data;
      if (!root || !root.label) {
        throw new Error("Invalid mind map format");
      }
      setMindMapData(root);
      setSelectedNode(root);
      setExploredNodes(new Set([root.id || "root"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load mind map");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMindMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNodeClick = (node: MindMapNode) => {
    setSelectedNode(node);
    const newExplored = new Set(exploredNodes);
    newExplored.add(node.id);
    setExploredNodes(newExplored);

    // Reset any ongoing quiz
    setQuizQuestions([]);
    setQuizFinished(false);

    // Update progress
    saveProgress({
      mindMapProgress: Math.min(100, Math.round((newExplored.size / 6) * 100)),
    } as Parameters<typeof saveProgress>[0]);
  };

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newCollapsed = new Set(collapsedNodes);
    if (newCollapsed.has(id)) {
      newCollapsed.delete(id);
    } else {
      newCollapsed.add(id);
    }
    setCollapsedNodes(newCollapsed);
  };

  const handleStartNodeQuiz = async (nodeLabel: string) => {
    setQuizLoading(true);
    setQuizQuestions([]);
    setQuizIndex(0);
    setSelectedAnswer(null);
    setIsAnswerSubmitted(false);
    setQuizScore(0);
    setQuizFinished(false);

    try {
      const res = await fetch("/api/exam-prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "node-question",
          classLevel,
          subject: subjectName,
          topic: topicName,
          nodeId: nodeLabel,
        }),
      });
      const json = await res.json();
      const raw = Array.isArray(json.data) ? json.data : (json.data?.questions || []);
      if (raw.length > 0) {
        setQuizQuestions(raw);
      }
    } catch {
      // ignore
    } finally {
      setQuizLoading(false);
    }
  };

  const handleQuizAnswer = (index: number) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswer(index);
    setIsAnswerSubmitted(true);

    if (index === quizQuestions[quizIndex].correctAnswer) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswerSubmitted(false);
    } else {
      setQuizFinished(true);
      addXP(XP_AWARDS.mindMapCompleted);
      saveProgress({
        mindMapProgress: 100,
        xpEarned: progress.xpEarned + XP_AWARDS.mindMapCompleted,
      } as Parameters<typeof saveProgress>[0]);
    }
  };

  const baseUrl = `/exam-prep/${resolvedParams.subject}/${resolvedParams.topic}`;
  const urlSuffix = `?class=${classLevel}&topicName=${encodeURIComponent(topicName)}&subjectName=${encodeURIComponent(subjectName)}`;

  // Render tree helper
  const renderTree = (node: MindMapNode, depth = 0) => {
    const isCollapsed = collapsedNodes.has(node.id);
    const isSelected = selectedNode?.id === node.id;
    const isExplored = exploredNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;

    const colors = ["#6c5ce7", "#00cec9", "#00b894", "#fdcb6e", "#e84393"];
    const nodeColor = node.color || colors[depth % colors.length];

    return (
      <div key={node.id} className="flex flex-col items-center my-2">
        <div
          onClick={() => handleNodeClick(node)}
          className={`px-4 py-2.5 rounded-2xl cursor-pointer transition-all flex items-center gap-2 border select-none ${
            isSelected
              ? "ring-2 ring-edu-cyan shadow-lg shadow-edu-cyan/20 scale-105"
              : "hover:scale-102 hover:border-white/20"
          } ${isExplored ? "glass bg-white/5" : "bg-background/90"}`}
          style={{ borderColor: nodeColor }}
        >
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: nodeColor }}
          />
          <span className="font-semibold text-sm whitespace-nowrap text-foreground">
            {node.label}
          </span>

          {hasChildren && (
            <button
              onClick={(e) => toggleCollapse(node.id, e)}
              className="ml-1 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-xs text-muted-foreground hover:text-white"
            >
              {isCollapsed ? "+" : "−"}
            </button>
          )}
        </div>

        {/* Children Render with connecting lines */}
        {hasChildren && !isCollapsed && (
          <div className="flex flex-col items-center w-full">
            {/* Vertical connector down from parent */}
            <div className="w-0.5 h-6 bg-white/15" />

            {/* Horizontal branch line */}
            <div className="flex justify-center gap-6 relative pt-2">
              {node.children!.map((child) => renderTree(child, depth + 1))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-screen pt-20 pb-16">
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-cyan to-edu-teal flex items-center justify-center glow-cyan">
                <Network className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Interactive Mind Map</h1>
                <p className="text-sm text-muted-foreground">
                  Explore concepts visually · Click nodes for deep dives & instant quizzes
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 glass rounded-xl px-3 py-1.5">
              <button
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs text-muted-foreground px-1">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground ml-1"
                title="Reset Zoom"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-cyan to-edu-teal flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">Building Interactive Mind Map...</p>
                <p className="text-muted-foreground text-sm">Structuring conceptual hierarchy for {topicName}</p>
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
              onClick={fetchMindMap}
              className="px-6 py-2.5 rounded-xl bg-edu-purple text-white font-medium hover:opacity-90"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Main Grid: Mind Map Viewport + Node Detail Panel */}
        {!loading && mindMapData && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Canvas/Tree Viewport (2 cols) */}
            <div className="lg:col-span-2 glass rounded-3xl p-6 min-h-[500px] flex items-center justify-center overflow-auto border border-white/5 relative">
              <div
                className="transition-transform duration-200 origin-center py-8 px-4"
                style={{ transform: `scale(${zoom})` }}
              >
                {renderTree(mindMapData)}
              </div>
            </div>

            {/* Node Inspector & Micro-Quiz Panel (1 col) */}
            <div className="space-y-4">
              <AnimatePresence mode="wait">
                {selectedNode ? (
                  <motion.div
                    key={selectedNode.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="glass rounded-3xl p-6 border border-edu-cyan/20"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs px-3 py-1 rounded-full bg-edu-cyan/10 text-edu-cyan font-semibold uppercase tracking-wider">
                        Concept Details
                      </span>
                      <span className="text-xs text-muted-foreground">Node selected</span>
                    </div>

                    <h2 className="text-xl font-bold mb-3 gradient-text">
                      {selectedNode.label}
                    </h2>

                    {selectedNode.explanation && (
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                        {selectedNode.explanation}
                      </p>
                    )}

                    {selectedNode.keyPoints && selectedNode.keyPoints.length > 0 && (
                      <div className="mb-4">
                        <div className="text-xs font-semibold uppercase text-foreground mb-2">Key Takeaways:</div>
                        <ul className="space-y-1.5">
                          {selectedNode.keyPoints.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <span className="text-edu-teal font-bold">•</span>
                              {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedNode.examTip && (
                      <div className="p-3 rounded-xl bg-edu-orange/10 border border-edu-orange/20 text-xs text-edu-orange mb-6">
                        <span className="font-bold">Exam Tip: </span>{selectedNode.examTip}
                      </div>
                    )}

                    {/* Quiz Me on This Node Button / Section */}
                    {quizQuestions.length === 0 && !quizLoading && !quizFinished && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleStartNodeQuiz(selectedNode.label)}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-edu-cyan to-edu-teal text-white font-semibold flex items-center justify-center gap-2 glow-cyan hover:opacity-90 transition-all text-sm"
                      >
                        <Sparkles className="w-4 h-4" /> Quiz Me on This Node (+10 XP)
                      </motion.button>
                    )}

                    {quizLoading && (
                      <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                        <RefreshCw className="w-4 h-4 animate-spin text-edu-cyan" />
                        Generating quick questions...
                      </div>
                    )}

                    {/* Interactive Node Quiz Component */}
                    {quizQuestions.length > 0 && !quizFinished && (
                      <div className="mt-4 p-4 rounded-2xl bg-black/40 border border-edu-cyan/30 space-y-4">
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span className="font-semibold text-edu-cyan">Node Quick Check</span>
                          <span>Q {quizIndex + 1} / {quizQuestions.length}</span>
                        </div>

                        <div className="text-sm font-semibold">
                          {quizQuestions[quizIndex].question}
                        </div>

                        <div className="space-y-2">
                          {quizQuestions[quizIndex].options.map((opt, i) => {
                            const isCorrect = i === quizQuestions[quizIndex].correctAnswer;
                            const isChosen = selectedAnswer === i;

                            let optClass = "glass hover:bg-white/10 text-muted-foreground";
                            if (isAnswerSubmitted) {
                              if (isCorrect) optClass = "bg-edu-teal/20 border-edu-teal text-edu-teal";
                              else if (isChosen) optClass = "bg-destructive/20 border-destructive text-destructive";
                            }

                            return (
                              <button
                                key={i}
                                onClick={() => handleQuizAnswer(i)}
                                disabled={isAnswerSubmitted}
                                className={`w-full text-left p-2.5 rounded-xl text-xs transition-all border border-transparent flex items-center justify-between ${optClass}`}
                              >
                                <span>{opt}</span>
                                {isAnswerSubmitted && isCorrect && <Check className="w-3.5 h-3.5 text-edu-teal" />}
                                {isAnswerSubmitted && isChosen && !isCorrect && <X className="w-3.5 h-3.5 text-destructive" />}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswerSubmitted && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                              {quizQuestions[quizIndex].explanation}
                            </p>
                            <button
                              onClick={handleNextQuizQuestion}
                              className="w-full py-2 rounded-xl bg-edu-cyan text-black font-semibold text-xs flex items-center justify-center gap-1 hover:opacity-90"
                            >
                              {quizIndex < quizQuestions.length - 1 ? "Next Question" : "Complete Node Quiz"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Quiz Complete Box */}
                    {quizFinished && (
                      <div className="mt-4 p-4 rounded-2xl bg-edu-teal/15 border border-edu-teal/30 text-center space-y-2">
                        <Trophy className="w-8 h-8 text-edu-teal mx-auto" />
                        <div className="font-bold text-sm text-edu-teal">Node Mastered!</div>
                        <div className="text-xs text-muted-foreground">
                          Score: {quizScore} / {quizQuestions.length} • +10 XP Awarded
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="glass rounded-3xl p-8 text-center text-muted-foreground">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Click any node in the map to view explanation, exam tips, and targeted quiz.
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
