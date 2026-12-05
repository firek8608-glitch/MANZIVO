"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DisclaimerBanner } from "@/components/ui/brand";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
} from "@/components/ui/primitives";
import { HorizontalBarChart, ProgressBar } from "@/components/ui/charts";
import type { AssessmentQuestion } from "@/lib/domain";
import { ClipboardCheck, Sparkles, ArrowRight, RotateCcw } from "lucide-react";

interface SavedAssessment {
  id: number;
  title: string;
  created_at: string;
  summary: {
    interest_patterns?: Array<{ category: string; score: number }>;
    possible_strengths?: string[];
    categories_to_explore?: string[];
    note?: string;
  };
  recommendations: Array<{
    career_id: number;
    slug: string;
    title: string;
    category: string;
    match_score: number;
    explanation: string;
  }>;
}

export function AssessmentClient() {
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [history, setHistory] = useState<SavedAssessment[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("My Career Self-Reflection");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<"take" | "results">("take");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadData(preferResults = false) {
    setLoading(true);
    try {
      const res = await fetch("/api/assessments");
      const data = await res.json();
      setQuestions(data.questions || []);
      const list = (data.assessments || []) as SavedAssessment[];
      setHistory(list);
      if (list.length > 0 && preferResults) {
        setSelectedAssessmentId(list[0].id);
        setMode("results");
      } else if (list.length > 0 && selectedAssessmentId === null) {
        setSelectedAssessmentId(list[0].id);
      }
    } catch {
      setError("Failed to load assessment.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answeredCount = Object.keys(answers).length;
  const progressPct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        title,
        answers: Object.entries(answers).map(([question_key, answer_value]) => ({
          question_key,
          answer_value,
        })),
      };
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit assessment.");
        setSubmitting(false);
        return;
      }
      await loadData(true);
      setMode("results");
    } catch {
      setError("Network error submitting assessment.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingState label="Loading Career Assessment..." />;

  const activeResult =
    history.find((h) => h.id === selectedAssessmentId) || history[0] || null;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Self-Reflection & Exploration Tool">
        This assessment helps organize your favorite subjects, activities, and working preferences.
        It is <strong>not</strong> a clinically validated psychological test or a guaranteed career
        prediction. Always explore multiple paths before deciding.
      </DisclaimerBanner>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant={mode === "take" ? "primary" : "outline"}
            size="sm"
            onClick={() => setMode("take")}
          >
            <ClipboardCheck className="h-4 w-4" />
            {history.length > 0 ? "Take New Reflection" : "Start Assessment"}
          </Button>
          {history.length > 0 && (
            <Button
              variant={mode === "results" ? "primary" : "outline"}
              size="sm"
              onClick={() => setMode("results")}
            >
              <Sparkles className="h-4 w-4" />
              Saved Results ({history.length})
            </Button>
          )}
        </div>
      </div>

      {mode === "take" ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="w-full sm:w-80">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Snapshot Label
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Term 1 Reflection"
                />
              </div>
              <div className="w-full sm:w-64">
                <ProgressBar
                  value={progressPct}
                  label="Questions Answered"
                  sublabel={`${answeredCount} / ${questions.length}`}
                />
              </div>
            </div>
          </Card>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <Card key={q.key}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge tone="violet">{q.category}</Badge>
                  <span className="text-xs text-slate-400">
                    Question {idx + 1} of {questions.length}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#111827]">{q.question}</h3>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.key] === opt.value;
                    return (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.key]: opt.value }))
                        }
                        className={`rounded-xl border p-3.5 text-left text-sm transition-all cursor-pointer ${
                          selected
                            ? "border-[#7C3AED] bg-[#F3E8FF]/60 font-medium text-[#172554] ring-2 ring-[#7C3AED]/20"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-xs text-slate-500">
              Answer at least 4 questions (all {questions.length} recommended) to generate explainable
              matches.
            </span>
            <Button type="submit" loading={submitting} disabled={answeredCount < 4}>
              Generate Exploration Results
            </Button>
          </div>
        </form>
      ) : activeResult ? (
        <div className="space-y-6">
          {history.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Saved Snapshots:</span>
              {history.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setSelectedAssessmentId(h.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    h.id === activeResult.id
                      ? "border-[#7C3AED] bg-[#F3E8FF] text-[#6D28D9]"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {h.title}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#111827]">Interest Patterns</h2>
                <Badge tone="neutral">Self-Reported</Badge>
              </div>
              <HorizontalBarChart
                items={(activeResult.summary.interest_patterns || []).map((p) => ({
                  label: p.category,
                  value: p.score,
                  hint: `${p.score}% alignment`,
                }))}
              />
            </Card>

            <Card className="lg:col-span-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Possible Strengths</h2>
                <ul className="mt-2.5 space-y-2">
                  {(activeResult.summary.possible_strengths || []).map((s) => (
                    <li
                      key={s}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2 text-sm text-slate-700"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111827]">Categories Worth Exploring</h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(activeResult.summary.categories_to_explore || []).map((c) => (
                    <Badge key={c} tone="violet">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#111827]">
                  Multiple Careers Worth Exploring
                </h2>
                <p className="text-xs text-slate-500">
                  We suggest several realistic directions rather than locking you into one path.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setMode("take")}>
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Reflection
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {activeResult.recommendations.map((rec) => (
                <div
                  key={rec.career_id}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="navy">{rec.category}</Badge>
                      <span className="text-xs font-semibold text-[#7C3AED]">
                        {rec.match_score}% pattern fit
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-[#111827]">{rec.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {rec.explanation}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <Link
                      href={`/careers?highlight=${rec.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
                    >
                      Explore details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/compare?ids=${rec.career_id}`}
                      className="text-xs font-medium text-slate-600 hover:text-[#111827]"
                    >
                      Compare
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No assessment snapshots yet"
          description="Take the 8-question self-reflection to see interest patterns and explainable career ideas."
          action={<Button onClick={() => setMode("take")}>Start Assessment</Button>}
        />
      )}
    </div>
  );
}
