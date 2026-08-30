"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BookMarked, ChevronRight, GraduationCap, User, Sparkles,
  Atom, FlaskConical, Heart, ArrowRight, Check, X
} from "lucide-react";
import { scienceCurriculum, type ClassCurriculum, type Subject, type Topic } from "./data/science-curriculum";
import { useStudent } from "./hooks/useExamPrep";

type Step = "identity" | "class" | "subject" | "topic";

export default function ExamPrepPage() {
  const router = useRouter();
  const { student, loaded, saveStudent } = useStudent();

  const [step, setStep] = useState<Step>("identity");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [selectedClass, setSelectedClass] = useState<ClassCurriculum | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [searchTopic, setSearchTopic] = useState("");

  useEffect(() => {
    if (loaded && student) {
      setName(student.name);
      const cls = scienceCurriculum.find((c) => c.classLevel === student.classLevel);
      if (cls) {
        setSelectedClass(cls);
        setStep("subject");
      } else {
        setStep("class");
      }
    } else if (loaded) {
      setStep("identity");
    }
  }, [loaded, student]);

  const handleNameSubmit = () => {
    if (!name.trim() || name.trim().length < 2) {
      setNameError("Please enter your name (at least 2 characters)");
      return;
    }
    setNameError("");
    setStep("class");
  };

  const handleClassSelect = (cls: ClassCurriculum) => {
    const saved = saveStudent(name.trim(), cls.classLevel);
    setSelectedClass(cls);
    setStep("subject");
    void saved;
  };

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setStep("topic");
    setSearchTopic("");
  };

  const handleTopicSelect = (topic: Topic) => {
    if (!selectedClass || !selectedSubject) return;
    router.push(`/exam-prep/${selectedSubject.id}/${topic.id}?class=${selectedClass.classLevel}&topicName=${encodeURIComponent(topic.name)}&subjectName=${encodeURIComponent(selectedSubject.name)}`);
  };

  const filteredTopics = selectedSubject?.topics.filter((t) =>
    t.name.toLowerCase().includes(searchTopic.toLowerCase())
  ) ?? [];

  const subjectIcon = (id: string) => {
    if (id === "physics") return <Atom className="w-6 h-6" />;
    if (id === "chemistry") return <FlaskConical className="w-6 h-6" />;
    if (id === "biology") return <Heart className="w-6 h-6" />;
    return <Sparkles className="w-6 h-6" />;
  };

  const stepLabels: Record<Step, string> = {
    identity: "Who are you?",
    class: "Select Class",
    subject: "Select Subject",
    topic: "Select Topic",
  };

  const steps: Step[] = ["identity", "class", "subject", "topic"];
  const currentStepIndex = steps.indexOf(step);

  return (
    <main className="min-h-screen pt-20 pb-16">
      {/* Background */}
      <div className="fixed inset-0 -z-10 mesh-gradient" />
      <div className="fixed inset-0 -z-10 bg-background/80" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <BookMarked className="w-4 h-4 text-edu-cyan" />
            <span className="text-sm text-muted-foreground">Exam Prep Mode</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Your AI Study <span className="gradient-text">Companion</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Class 6–12 Science · AI Notes · Flashcards · HOTS · Practice Tests
          </p>
        </motion.div>

        {/* Breadcrumb Steps */}
        <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (i < currentStepIndex) {
                    if (s === "identity") { setStep("identity"); }
                    else if (s === "class") { setStep("class"); }
                    else if (s === "subject") { setStep("subject"); }
                  }
                }}
                disabled={i >= currentStepIndex}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  i === currentStepIndex
                    ? "bg-edu-purple text-white"
                    : i < currentStepIndex
                    ? "bg-edu-purple/20 text-edu-purple cursor-pointer hover:bg-edu-purple/30"
                    : "bg-white/5 text-muted-foreground cursor-not-allowed"
                }`}
              >
                {i < currentStepIndex ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-xs">{i + 1}</span>
                )}
                <span className="hidden sm:inline">{stepLabels[s]}</span>
              </button>
              {i < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>

        {/* Content Panel */}
        <AnimatePresence mode="wait">

          {/* STEP 1: Identity */}
          {step === "identity" && (
            <motion.div
              key="identity"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              className="glass rounded-3xl p-8 max-w-md mx-auto"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-purple to-edu-cyan flex items-center justify-center glow-purple">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Welcome!</h2>
                  <p className="text-sm text-muted-foreground">Enter your name to get started</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Your Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setNameError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleNameSubmit()}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-edu-purple focus:ring-1 focus:ring-edu-purple transition-all"
                    autoFocus
                  />
                  {nameError && (
                    <p className="text-sm text-destructive mt-1 flex items-center gap-1">
                      <X className="w-3 h-3" /> {nameError}
                    </p>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNameSubmit}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity glow-purple"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Class Selection */}
          {step === "class" && (
            <motion.div
              key="class"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  Hi <span className="gradient-text">{name}</span>! Select your Class
                </h2>
                <p className="text-muted-foreground">Content will be tailored to your class level</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {scienceCurriculum.map((cls, i) => (
                  <motion.button
                    key={cls.classLevel}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleClassSelect(cls)}
                    className="glass rounded-2xl p-6 flex flex-col items-center gap-3 hover:bg-white/5 hover:border-edu-purple/50 border border-transparent transition-all group"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-edu-purple/30 to-edu-cyan/30 flex items-center justify-center group-hover:from-edu-purple/50 group-hover:to-edu-cyan/50 transition-all">
                      <GraduationCap className="w-7 h-7 text-edu-cyan" />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold gradient-text">{cls.classLevel}</div>
                      <div className="text-xs text-muted-foreground">Class {cls.classLevel}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {cls.subjects.reduce((acc, s) => acc + s.topics.length, 0)} topics
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Subject Selection */}
          {step === "subject" && selectedClass && (
            <motion.div
              key="subject"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  Class <span className="gradient-text">{selectedClass.classLevel}</span> — Select Subject
                </h2>
                <p className="text-muted-foreground">Choose the subject you want to prepare for</p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedClass.subjects.map((subject, i) => (
                  <motion.button
                    key={subject.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSubjectSelect(subject)}
                    className="glass rounded-2xl p-6 flex flex-col items-center gap-4 hover:bg-white/5 border border-transparent hover:border-edu-cyan/40 transition-all group text-left"
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-lg`}>
                      {subjectIcon(subject.id)}
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold mb-1">{subject.name}</div>
                      <div className="text-sm text-muted-foreground">{subject.topics.length} topics</div>
                    </div>
                    <div className="flex flex-wrap gap-1 justify-center">
                      {subject.topics.slice(0, 3).map((t) => (
                        <span key={t.id} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground">
                          {t.name.split(" ").slice(0, 2).join(" ")}
                        </span>
                      ))}
                      {subject.topics.length > 3 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-edu-purple/20 text-edu-purple">
                          +{subject.topics.length - 3} more
                        </span>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setStep("class")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Change Class
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Topic Selection */}
          {step === "topic" && selectedSubject && (
            <motion.div
              key="topic"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  <span className="gradient-text">{selectedSubject.name}</span> — Select Topic
                </h2>
                <p className="text-muted-foreground">Pick a topic to start your exam preparation</p>
              </div>

              {/* Search */}
              <div className="relative mb-4 max-w-md mx-auto">
                <input
                  type="text"
                  value={searchTopic}
                  onChange={(e) => setSearchTopic(e.target.value)}
                  placeholder="Search topics..."
                  className="w-full pl-4 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-edu-purple transition-all"
                />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredTopics.map((topic, i) => (
                  <motion.button
                    key={topic.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3) }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleTopicSelect(topic)}
                    className="glass rounded-xl p-4 flex items-center justify-between hover:bg-white/5 border border-transparent hover:border-edu-purple/40 transition-all group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-edu-purple/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-edu-purple text-xs font-bold">{i + 1}</span>
                      </div>
                      <div>
                        <div className="font-medium text-sm group-hover:text-edu-cyan transition-colors">{topic.name}</div>
                        <div className="flex gap-1 mt-0.5">
                          {topic.hasAR && <span className="text-xs px-1.5 py-0.5 rounded bg-edu-purple/20 text-edu-purple">AR</span>}
                          {topic.hasVR && <span className="text-xs px-1.5 py-0.5 rounded bg-edu-cyan/20 text-edu-cyan">VR</span>}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-edu-cyan group-hover:translate-x-1 transition-all flex-shrink-0" />
                  </motion.button>
                ))}

                {filteredTopics.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No topics found for &quot;{searchTopic}&quot;</p>
                  </div>
                )}
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setStep("subject")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Change Subject
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
}
