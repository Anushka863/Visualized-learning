"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  PenTool,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Sparkles,
  RefreshCw,
  Award,
  HelpCircle,
  Target
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";
import { XP_AWARDS } from "../../../data/science-curriculum";

interface DiagramPart {
  id: string;
  name: string;
  description: string;
  x: number; // percentage on SVG
  y: number;
}

interface DiagramData {
  title: string;
  svgType: "heart" | "cell" | "eye" | "atom" | "circuit" | "dna";
  parts: DiagramPart[];
}

const TOPIC_DIAGRAMS: Record<string, DiagramData> = {
  default: {
    title: "Human Circulatory System — Heart",
    svgType: "heart",
    parts: [
      { id: "p1", name: "Superior Vena Cava", description: "Brings deoxygenated blood from the upper body into the right atrium.", x: 28, y: 22 },
      { id: "p2", name: "Aorta", description: "Largest artery, distributes oxygen-rich blood to the entire body.", x: 50, y: 15 },
      { id: "p3", name: "Pulmonary Artery", description: "Carries deoxygenated blood from the right ventricle to the lungs.", x: 72, y: 24 },
      { id: "p4", name: "Right Atrium", description: "Receives deoxygenated blood from the vena cava.", x: 26, y: 48 },
      { id: "p5", name: "Left Atrium", description: "Receives oxygenated blood from the pulmonary veins.", x: 74, y: 48 },
      { id: "p6", name: "Right Ventricle", description: "Pumps deoxygenated blood to the lungs through the pulmonary artery.", x: 36, y: 78 },
      { id: "p7", name: "Left Ventricle", description: "Thickest muscular chamber, pumps oxygenated blood into the aorta.", x: 64, y: 78 },
      { id: "p8", name: "Septum", description: "Muscular wall dividing the left and right sides of the heart to prevent mixing.", x: 50, y: 65 },
    ],
  },
  cell: {
    title: "Typical Eukaryotic Cell Structure",
    svgType: "cell",
    parts: [
      { id: "c1", name: "Nucleus", description: "Contains genetic material (DNA) and coordinates cell activities.", x: 50, y: 45 },
      { id: "c2", name: "Mitochondria", description: "Powerhouse of the cell, produces ATP via cellular respiration.", x: 25, y: 35 },
      { id: "c3", name: "Cell Membrane", description: "Selectively permeable lipid bilayer controlling entry and exit.", x: 12, y: 50 },
      { id: "c4", name: "Cytoplasm", description: "Gel-like fluid inside the cell where chemical reactions occur.", x: 45, y: 70 },
      { id: "c5", name: "Endoplasmic Reticulum", description: "Synthesizes lipids and modifies proteins.", x: 75, y: 40 },
      { id: "c6", name: "Golgi Apparatus", description: "Packages and distributes proteins for secretion.", x: 30, y: 75 },
    ],
  },
  eye: {
    title: "Structure of Human Eye",
    svgType: "eye",
    parts: [
      { id: "e1", name: "Cornea", description: "Transparent front layer responsible for most light refraction.", x: 15, y: 50 },
      { id: "e2", name: "Iris", description: "Colored ring controlling the size of the pupil.", x: 25, y: 35 },
      { id: "e3", name: "Pupil", description: "Aperture through which light enters the eye.", x: 25, y: 50 },
      { id: "e4", name: "Crystalline Lens", description: "Flexible biconvex lens that adjusts focal length onto the retina.", x: 35, y: 50 },
      { id: "e5", name: "Retina", description: "Light-sensitive inner layer with photoreceptors (rods & cones).", x: 80, y: 50 },
      { id: "e6", name: "Optic Nerve", description: "Transmits visual impulses from retina to the brain.", x: 92, y: 65 },
    ],
  },
};

export default function DiagramPracticePage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  // Determine diagram by topic keywords
  const topicLower = topicName.toLowerCase();
  let diagram = TOPIC_DIAGRAMS.default;
  if (topicLower.includes("cell") || topicLower.includes("tissue")) diagram = TOPIC_DIAGRAMS.cell;
  if (topicLower.includes("eye") || topicLower.includes("light") || topicLower.includes("optics")) diagram = TOPIC_DIAGRAMS.eye;

  const [showLabels, setShowLabels] = useState(true);
  const [selectedPart, setSelectedPart] = useState<DiagramPart | null>(null);

  // Identification Quiz mode
  const [quizMode, setQuizMode] = useState(false);
  const [targetPart, setTargetPart] = useState<DiagramPart | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const startIdentificationQuiz = () => {
    setQuizMode(true);
    setShowLabels(false);
    setSelectedPart(null);
    setQuizFeedback(null);
    setScore(0);
    setAttempts(0);
    pickNextTarget();
  };

  const pickNextTarget = () => {
    const random = diagram.parts[Math.floor(Math.random() * diagram.parts.length)];
    setTargetPart(random);
    setQuizFeedback(null);
  };

  const handlePartClick = (part: DiagramPart) => {
    if (quizMode && targetPart) {
      setAttempts((prev) => prev + 1);
      if (part.id === targetPart.id) {
        setScore((prev) => prev + 1);
        setQuizFeedback({
          isCorrect: true,
          message: `Correct! That is the ${part.name}.`,
        });
        const xp = addXP(XP_AWARDS.diagramCompleted);
        saveProgress({
          diagramScore: Math.min(100, (progress.diagramScore || 0) + 20),
          xpEarned: progress.xpEarned + xp,
        } as Parameters<typeof saveProgress>[0]);
      } else {
        setQuizFeedback({
          isCorrect: false,
          message: `Incorrect! You clicked ${part.name}. Look for ${targetPart.name}.`,
        });
      }
    } else {
      setSelectedPart(part);
    }
  };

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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-cyan to-edu-blue flex items-center justify-center glow-cyan">
                <PenTool className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Interactive Diagram Practice</h1>
                <p className="text-sm text-muted-foreground">
                  {diagram.title} · Click components & test label recall
                </p>
              </div>
            </div>

            {/* Mode Controls */}
            <div className="flex items-center gap-3">
              {!quizMode ? (
                <>
                  <button
                    onClick={() => setShowLabels(!showLabels)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold"
                  >
                    {showLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showLabels ? "Hide Labels" : "Show Labels"}
                  </button>
                  <button
                    onClick={startIdentificationQuiz}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-edu-cyan to-edu-teal text-white font-semibold text-xs glow-cyan"
                  >
                    <Target className="w-3.5 h-3.5" /> Test Identification (+10 XP)
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setQuizMode(false);
                    setShowLabels(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold"
                >
                  Exit Test Mode
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quiz Target Prompt Bar */}
        {quizMode && targetPart && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-4 mb-6 border border-edu-cyan/40 bg-edu-cyan/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-edu-cyan/20 text-edu-cyan flex items-center justify-center font-bold text-sm">
                ?
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-edu-cyan font-bold">CLICK THE TARGET PART:</div>
                <div className="text-lg font-bold text-foreground">{targetPart.name}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-xs text-muted-foreground">
                Score: <strong className="text-edu-teal">{score}</strong> / {attempts}
              </div>
              {quizFeedback && (
                <button
                  onClick={pickNextTarget}
                  className="px-4 py-1.5 rounded-xl bg-edu-cyan text-black font-semibold text-xs"
                >
                  Next Target →
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Main Grid: SVG Interactive Board + Description Panel */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Diagram Canvas Viewport (2 cols) */}
          <div className="lg:col-span-2 glass rounded-3xl p-6 min-h-[480px] flex items-center justify-center relative border border-white/10 overflow-hidden">
            {/* SVG Background Schematic Graphic */}
            <svg viewBox="0 0 600 450" className="w-full max-w-[540px] h-auto select-none">
              <defs>
                <radialGradient id="organGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6c5ce7" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00cec9" stopOpacity="0.05" />
                </radialGradient>
              </defs>

              {/* Schematic Silhouette */}
              <rect x="20" y="20" width="560" height="410" rx="30" fill="url(#organGlow)" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              
              {/* Biological/Organ outline representation */}
              <path
                d="M 300,100 C 420,80 500,200 450,320 C 400,420 200,420 150,320 C 100,200 180,80 300,100 Z"
                fill="rgba(108, 92, 231, 0.15)"
                stroke="rgba(0, 206, 201, 0.5)"
                strokeWidth="3"
                strokeDasharray="6,4"
              />

              {/* Internal chambers/contours */}
              <circle cx="300" cy="230" r="90" fill="rgba(0, 184, 148, 0.1)" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <line x1="300" y1="140" x2="300" y2="380" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
              <line x1="180" y1="230" x2="420" y2="230" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />

              {/* Interactive Hotspot Nodes */}
              {diagram.parts.map((part) => {
                const posX = (part.x / 100) * 600;
                const posY = (part.y / 100) * 450;
                const isSelected = selectedPart?.id === part.id;

                return (
                  <g
                    key={part.id}
                    onClick={() => handlePartClick(part)}
                    className="cursor-pointer group"
                  >
                    {/* Pulsing ring */}
                    <circle
                      cx={posX}
                      cy={posY}
                      r={isSelected ? "14" : "10"}
                      className="fill-edu-cyan/30 stroke-edu-cyan group-hover:scale-125 transition-all duration-200"
                      strokeWidth="2"
                    />
                    {/* Center pin */}
                    <circle cx={posX} cy={posY} r="5" className="fill-white" />

                    {/* Label Tag (if toggled on) */}
                    {showLabels && (
                      <g className="transition-opacity duration-200">
                        <rect
                          x={posX > 300 ? posX + 12 : posX - 140}
                          y={posY - 12}
                          width="128"
                          height="24"
                          rx="6"
                          className="fill-black/80 stroke-white/20"
                          strokeWidth="1"
                        />
                        <text
                          x={posX > 300 ? posX + 18 : posX - 134}
                          y={posY + 4}
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {part.name.length > 18 ? `${part.name.substring(0, 16)}...` : part.name}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Details & Feedback Inspector (1 col) */}
          <div className="space-y-4">
            {/* Feedback Alert if quiz active */}
            {quizFeedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`glass rounded-3xl p-5 border ${
                  quizFeedback.isCorrect
                    ? "border-edu-teal/40 bg-edu-teal/10 text-edu-teal"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm mb-1">
                  {quizFeedback.isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  {quizFeedback.isCorrect ? "Correct Identification!" : "Incorrect"}
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">{quizFeedback.message}</p>
              </motion.div>
            )}

            {/* Selected Component Description */}
            <AnimatePresence mode="wait">
              {selectedPart ? (
                <motion.div
                  key={selectedPart.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="glass rounded-3xl p-6 border border-edu-cyan/30 space-y-4"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-edu-cyan">
                    Anatomical Structure
                  </div>
                  <h2 className="text-xl font-bold gradient-text">{selectedPart.name}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedPart.description}
                  </p>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Part ID: #{selectedPart.id}</span>
                    <span className="text-edu-teal font-semibold">Active in Board</span>
                  </div>
                </motion.div>
              ) : (
                <div className="glass rounded-3xl p-8 text-center text-muted-foreground border border-white/5 space-y-2">
                  <PenTool className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Click any hotspot on the diagram to inspect its anatomical function.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  );
}
