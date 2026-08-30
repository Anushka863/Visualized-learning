/**
 * useExamPrep — shared hook for all exam prep pages
 * Handles: student identity, progress load/save, XP management
 */

"use client";

import { useState, useEffect, useCallback } from "react";

export interface ExamPrepStudent {
  id: string;
  name: string;
  classLevel: string;
}

export interface ExamPrepProgressData {
  notesProgress: number;
  flashcardProgress: number;
  flashcardMastery: number;
  mindMapProgress: number;
  revisionProgress: number;
  diagramScore: number;
  HOTSScore: number;
  practiceScore: number;
  PYQScore: number;
  completionPercentage: number;
  xpEarned: number;
  confidence: number;
  timeSpent: number;
  weakTopics: string[];
  badges: string[];
  flashcardKnown: number;
  flashcardNeedPractice: number;
  flashcardTotal: number;
}

const DEFAULT_PROGRESS: ExamPrepProgressData = {
  notesProgress: 0,
  flashcardProgress: 0,
  flashcardMastery: 0,
  mindMapProgress: 0,
  revisionProgress: 0,
  diagramScore: 0,
  HOTSScore: 0,
  practiceScore: 0,
  PYQScore: 0,
  completionPercentage: 0,
  xpEarned: 0,
  confidence: -1,
  timeSpent: 0,
  weakTopics: [],
  badges: [],
  flashcardKnown: 0,
  flashcardNeedPractice: 0,
  flashcardTotal: 0,
};

function generateStudentId(name: string): string {
  // Simple consistent ID from name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `student_${Math.abs(hash)}_${name.toLowerCase().replace(/\s+/g, "_")}`;
}

export function useStudent() {
  const [student, setStudent] = useState<ExamPrepStudent | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("examprep_student");
    if (stored) {
      try {
        setStudent(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
    setLoaded(true);
  }, []);

  const saveStudent = useCallback((name: string, classLevel: string) => {
    const s: ExamPrepStudent = {
      id: generateStudentId(name),
      name,
      classLevel,
    };
    localStorage.setItem("examprep_student", JSON.stringify(s));
    setStudent(s);
    return s;
  }, []);

  const clearStudent = useCallback(() => {
    localStorage.removeItem("examprep_student");
    setStudent(null);
  }, []);

  return { student, loaded, saveStudent, clearStudent };
}

export function useTopicProgress(
  student: ExamPrepStudent | null,
  subject: string,
  topic: string
) {
  const [progress, setProgress] = useState<ExamPrepProgressData>(DEFAULT_PROGRESS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load progress from API (MongoDB)
  const loadProgress = useCallback(async () => {
    if (!student) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/exam-prep/progress?studentId=${encodeURIComponent(student.id)}&classLevel=${encodeURIComponent(student.classLevel)}&subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(topic)}`
      );
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          const d = json.data[0];
          setProgress({
            notesProgress: d.notesProgress ?? 0,
            flashcardProgress: d.flashcardProgress ?? 0,
            flashcardMastery: d.flashcardMastery ?? 0,
            mindMapProgress: d.mindMapProgress ?? 0,
            revisionProgress: d.revisionProgress ?? 0,
            diagramScore: d.diagramScore ?? 0,
            HOTSScore: d.HOTSScore ?? 0,
            practiceScore: d.practiceScore ?? 0,
            PYQScore: d.PYQScore ?? 0,
            completionPercentage: d.completionPercentage ?? 0,
            xpEarned: d.xpEarned ?? 0,
            confidence: d.confidence ?? -1,
            timeSpent: d.timeSpent ?? 0,
            weakTopics: d.weakTopics ?? [],
            badges: d.badges ?? [],
            flashcardKnown: d.flashcardKnown ?? 0,
            flashcardNeedPractice: d.flashcardNeedPractice ?? 0,
            flashcardTotal: d.flashcardTotal ?? 0,
          });
        }
      }
    } catch {
      // Silently fail — progress stays at default
    } finally {
      setLoading(false);
    }
  }, [student, subject, topic]);

  // Save / upsert progress to API
  const saveProgress = useCallback(async (updates: Partial<ExamPrepProgressData>) => {
    if (!student) return;
    const newProgress = { ...progress, ...updates };
    setProgress(newProgress);
    setSaving(true);
    try {
      await fetch("/api/exam-prep/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          studentName: student.name,
          classLevel: student.classLevel,
          subject,
          topic,
          ...newProgress,
        }),
      });
    } catch {
      // Silently fail
    } finally {
      setSaving(false);
    }
  }, [student, subject, topic, progress]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  return { progress, loading, saving, saveProgress, loadProgress };
}

// Global XP management
export function useXP() {
  const [totalXP, setTotalXP] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    const stored = parseInt(localStorage.getItem("examprep_total_xp") || "0", 10);
    setTotalXP(stored);
    setLevel(Math.floor(stored / 100) + 1);
  }, []);

  const addXP = useCallback((amount: number) => {
    setTotalXP((prev) => {
      const next = prev + amount;
      localStorage.setItem("examprep_total_xp", String(next));
      setLevel(Math.floor(next / 100) + 1);
      return next;
    });
    return amount;
  }, []);

  return { totalXP, level, addXP };
}
