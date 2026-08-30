"use client";

import { useState, use, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  MessageSquare,
  ChevronLeft,
  Send,
  Sparkles,
  Bot,
  User,
  RefreshCw,
  Lightbulb,
  HelpCircle,
  Brain,
  Star
} from "lucide-react";
import { useStudent, useTopicProgress, useXP } from "../../../hooks/useExamPrep";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function DoubtSolvingPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const classLevel = searchParams.get("class") || "10";
  const topicName = searchParams.get("topicName") || resolvedParams.topic.replace(/-/g, " ");
  const subjectName = searchParams.get("subjectName") || resolvedParams.subject;

  const { student } = useStudent();
  const { progress, saveProgress } = useTopicProgress(student, resolvedParams.subject, topicName);
  const { addXP } = useXP();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "intro",
      role: "assistant",
      content: `Hello! I am your AI science doubt mentor for **${topicName}** (Class ${classLevel} ${subjectName}). Ask me any question, doubt, or request for simplified explanations!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const quickPrompts = [
    `Explain ${topicName} simply.`,
    `Why does this process happen?`,
    `Give a real-life analogy for ${topicName}.`,
    `Give me a 3-mark exam answer.`,
    `How can I remember this easily?`,
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input.trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/educhat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          classLevel,
        }),
      });

      if (!res.ok) throw new Error("Failed to get answer");

      // Check if streaming or standard JSON response
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream") || contentType.includes("text/plain")) {
        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let assistantContent = "";

        const assistantMsgId = (Date.now() + 1).toString();
        setMessages((prev) => [
          ...prev,
          { id: assistantMsgId, role: "assistant", content: "" },
        ]);

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            assistantContent += decoder.decode(value, { stream: true });
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: assistantContent }
                  : msg
              )
            );
          }
        }
      } else {
        const json = await res.json();
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: json.response || json.message || "I answered your query.",
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }

      const xp = addXP(5);
      saveProgress({
        xpEarned: (progress.xpEarned || 0) + xp,
      } as Parameters<typeof saveProgress>[0]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, I ran into an issue answering. Please try asking again!",
        },
      ]);
    } finally {
      setLoading(false);
    }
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
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-edu-teal to-edu-purple flex items-center justify-center glow-purple">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Ask EduChat — Topic Doubts</h1>
              <p className="text-sm text-muted-foreground">
                Context-aware AI tutor tailored to {topicName} · Class {classLevel} {subjectName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(p)}
              disabled={loading}
              className="px-3.5 py-1.5 rounded-full glass hover:bg-white/10 text-xs font-semibold text-edu-cyan whitespace-nowrap border border-edu-cyan/20 transition-all flex items-center gap-1.5 disabled:opacity-40"
            >
              <Sparkles className="w-3 h-3" />
              {p}
            </button>
          ))}
        </div>

        {/* Chat Stream Window */}
        <div className="glass rounded-3xl p-6 border border-white/10 min-h-[460px] max-h-[560px] flex flex-col justify-between mb-4 overflow-hidden">
          {/* Message List */}
          <div className="overflow-y-auto space-y-4 pr-2 flex-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-edu-purple to-edu-cyan flex items-center justify-center flex-shrink-0 text-white shadow-md">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`p-4 rounded-2xl max-w-[85%] text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-edu-purple text-white rounded-br-none"
                      : "bg-white/5 border border-white/10 text-foreground rounded-bl-none whitespace-pre-wrap"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-foreground">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 justify-start items-center text-muted-foreground text-xs">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-edu-purple to-edu-cyan flex items-center justify-center text-white">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-edu-cyan" />
                  <span>EduChat is analyzing your science doubt...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="pt-4 border-t border-white/10 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder={`Ask any doubt about ${topicName}...`}
              className="flex-1 px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-foreground text-sm focus:outline-none focus:border-edu-purple transition-all"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || loading}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-edu-purple to-edu-cyan text-white hover:opacity-90 disabled:opacity-30 transition-all flex items-center justify-center glow-purple"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
