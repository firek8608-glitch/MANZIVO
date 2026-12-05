"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Modal,
  Textarea,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import {
  Bot,
  MessageSquarePlus,
  Send,
  Sparkles,
  Users,
  AlertTriangle,
} from "lucide-react";

interface Conversation {
  id: number;
  title: string;
  mode: string;
  updated_at: string;
}

interface Message {
  id: number;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

interface HandoffSummary {
  student_interests: string[];
  careers_explored: string[];
  skills_and_strengths: string[];
  open_questions: string[];
  guidance_needed: string;
}

const SUGGESTED_QUESTIONS = [
  "Compare BS Computer Science vs BS Software Engineering for an ICS student in Pakistan.",
  "I enjoy both Mathematics and Design — what careers connect both?",
  "What beginner skills should I test during summer before starting university?",
  "What challenges should I know before choosing Chartered Accountancy vs BBA?",
];

export function MentorClient() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [providerStatus, setProviderStatus] = useState<{
    configured: boolean;
    provider: string;
  }>({ configured: false, provider: "unconfigured" });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [handoffDraft, setHandoffDraft] = useState<HandoffSummary | null>(null);
  const [handoffLoading, setHandoffLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadMentor(convId?: number | null) {
    setLoading(true);
    const param = convId ? `?conversation_id=${convId}` : "";
    const res = await fetch(`/api/ai-mentor${param}`);
    const data = await res.json();
    setProviderStatus(data.providerStatus || { configured: false, provider: "unconfigured" });
    setConversations(data.conversations || []);
    setActiveId(data.activeConversationId ?? null);
    setMessages(data.messages || []);
    setLoading(false);
  }

  useEffect(() => {
    loadMentor();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    setError("");
    setSending(true);
    if (!text) setInput("");

    const tempUserMsg: Message = {
      id: Date.now(),
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch("/api/ai-mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: activeId ?? undefined,
          message: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send message.");
        setSending(false);
        return;
      }
      await loadMentor(data.conversation_id);
    } catch {
      setError("Network error communicating with AI Mentor.");
    } finally {
      setSending(false);
    }
  }

  async function prepareHandoff() {
    setHandoffLoading(true);
    setHandoffOpen(true);
    const res = await fetch("/api/ai-mentor/handoff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: activeId ?? undefined }),
    });
    const data = await res.json();
    setHandoffDraft(data.summary || null);
    setHandoffLoading(false);
  }

  function proceedToCounselling() {
    if (!handoffDraft) return;
    sessionStorage.setItem(
      "manzivo_approved_handoff",
      JSON.stringify({
        ai_conversation_id: activeId,
        summary: handoffDraft,
      })
    );
    setHandoffOpen(false);
    router.push("/counselling?handoff=1");
  }

  if (loading) return <LoadingState label="Opening AI Career Mentor..." />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {providerStatus.configured ? (
            <Badge tone="success">
              Live AI Active ({providerStatus.provider.toUpperCase()})
            </Badge>
          ) : (
            <Badge tone="warning">
              <AlertTriangle className="h-3 w-3" />
              AI API Not Configured — Demo Preview Mode
            </Badge>
          )}
          <span className="text-xs text-slate-500">
            Automated exploration assistant — not a qualified human counsellor.
          </span>
        </div>

        <Button variant="secondary" size="sm" onClick={prepareHandoff}>
          <Users className="h-4 w-4" />
          Request Human Advice
        </Button>
      </div>

      {!providerStatus.configured && (
        <DisclaimerBanner title="Configuration Notice" tone="amber">
          No external LLM key (<code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code>) is set
          in <code>.env.local</code>. Responses below are clearly marked structured demo previews
          using your saved MANZIVO profile — never pretending to be live generative AI.
        </DisclaimerBanner>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Conversation Sidebar */}
        <Card padding="p-4" className="lg:col-span-4 space-y-3 h-fit">
          <Button
            variant="primary"
            className="w-full"
            size="sm"
            onClick={() => {
              setActiveId(null);
              setMessages([]);
            }}
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Conversation
          </Button>

          <div className="space-y-1.5 max-h-[360px] overflow-y-auto">
            <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Saved Conversations
            </p>
            {conversations.length === 0 ? (
              <p className="px-2 py-3 text-xs text-slate-500">
                Start a chat to save your questions.
              </p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => loadMentor(c.id)}
                  className={`w-full rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    activeId === c.id
                      ? "bg-[#F3E8FF] font-semibold text-[#6D28D9]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="block truncate">{c.title}</span>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Chat Area */}
        <Card padding="p-0" className="lg:col-span-8 flex flex-col overflow-hidden min-h-[540px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[480px]">
            {messages.length === 0 ? (
              <div className="py-8 text-center space-y-5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3E8FF] text-[#7C3AED]">
                  <Bot className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#111827]">
                    Ask anything about careers, Pakistani degrees, or skills
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                    Your authorized profile & assessment context helps tailor explanations, without
                    locking you into a single career.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 text-left max-w-xl mx-auto">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs text-slate-700 hover:border-[#7C3AED] hover:bg-[#F3E8FF]/30 transition-colors cursor-pointer"
                    >
                      <Sparkles className="mb-1 h-3.5 w-3.5 text-[#7C3AED]" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#172554] text-white"
                        : "border border-slate-200 bg-[#F8FAFC] text-[#111827]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="text-xs text-slate-400 italic">Thinking through options...</div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mx-5 mb-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-slate-200 bg-white p-4 flex items-center gap-2.5"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a degree, skill, or career challenge..."
              disabled={sending}
            />
            <Button type="submit" loading={sending} disabled={!input.trim()}>
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>

      {/* AI-to-Human Handoff Review Modal */}
      <Modal
        open={handoffOpen}
        onClose={() => setHandoffOpen(false)}
        title="Review Summary Before Sharing With a Counsellor"
        subtitle="You control your privacy. Edit or remove anything before approving."
        maxWidth="max-w-2xl"
      >
        {handoffLoading || !handoffDraft ? (
          <LoadingState label="Preparing handoff summary..." />
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                Student Interests (comma-separated)
              </label>
              <Input
                value={handoffDraft.student_interests.join(", ")}
                onChange={(e) =>
                  setHandoffDraft({
                    ...handoffDraft,
                    student_interests: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                Career Options Explored
              </label>
              <Input
                value={handoffDraft.careers_explored.join(", ")}
                onChange={(e) =>
                  setHandoffDraft({
                    ...handoffDraft,
                    careers_explored: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                Skills & Strengths Discussed
              </label>
              <Input
                value={handoffDraft.skills_and_strengths.join(", ")}
                onChange={(e) =>
                  setHandoffDraft({
                    ...handoffDraft,
                    skills_and_strengths: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                Questions You Still Have
              </label>
              <Textarea
                rows={3}
                value={handoffDraft.open_questions.join("\n")}
                onChange={(e) =>
                  setHandoffDraft({
                    ...handoffDraft,
                    open_questions: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                Areas Requiring Guidance
              </label>
              <Textarea
                rows={2}
                value={handoffDraft.guidance_needed}
                onChange={(e) =>
                  setHandoffDraft({ ...handoffDraft, guidance_needed: e.target.value })
                }
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="ghost" onClick={() => setHandoffOpen(false)}>
                Cancel
              </Button>
              <Button onClick={proceedToCounselling}>
                Approve Summary & Choose Counsellor
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
