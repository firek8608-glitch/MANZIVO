"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import { CheckCircle2, Clock, FlaskConical, Sparkles } from "lucide-react";

interface ChallengeTask {
  key: string;
  label: string;
  type: "text" | "textarea" | "select";
  placeholder?: string;
  options?: string[];
}

interface Challenge {
  id: number;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  estimated_minutes: number;
  instructions: string;
  interactive_prompt: {
    scenario?: string;
    dataset?: Array<Record<string, string | number>>;
    tasks?: ChallengeTask[];
  };
  related_career_slugs: string[];
}

interface Submission {
  submission_id: number;
  challenge_id: number;
  challenge_title: string;
  category: string;
  enjoyed: boolean;
  difficulty_rating: number;
  try_similar_again: boolean;
  learned_notes: string;
  related_career_slugs: string[];
  created_at: string;
}

export function TestingLabClient({ isStudent }: { isStudent: boolean }) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [taskValues, setTaskValues] = useState<Record<string, string>>({});
  const [enjoyed, setEnjoyed] = useState(true);
  const [difficultyRating, setDifficultyRating] = useState(3);
  const [tryAgain, setTryAgain] = useState(true);
  const [learnedNotes, setLearnedNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  async function loadLab() {
    setLoading(true);
    const res = await fetch("/api/testing-lab");
    const data = await res.json();
    setChallenges(data.challenges || []);
    setSubmissions(data.submissions || []);
    setLoading(false);
  }

  useEffect(() => {
    loadLab();
  }, []);

  function openChallenge(ch: Challenge) {
    setActiveChallenge(ch);
    const init: Record<string, string> = {};
    (ch.interactive_prompt.tasks || []).forEach((t) => {
      init[t.key] = t.options?.[0] || "";
    });
    setTaskValues(init);
    setEnjoyed(true);
    setDifficultyRating(3);
    setTryAgain(true);
    setLearnedNotes("");
    setError("");
  }

  async function submitChallenge(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChallenge) return;
    setError("");
    setSubmitting(true);

    const res = await fetch("/api/testing-lab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challenge_id: activeChallenge.id,
        submission: taskValues,
        reflection: {
          enjoyed,
          difficulty_rating: difficultyRating,
          try_similar_again: tryAgain,
          learned_notes: learnedNotes,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to submit challenge.");
      setSubmitting(false);
      return;
    }

    setActiveChallenge(null);
    setSubmitting(false);
    setToast("Challenge & reflection saved! Check your explored careers below.");
    setTimeout(() => setToast(""), 3500);
    await loadLab();
  }

  if (loading) return <LoadingState label="Loading Career Testing Lab..." />;

  const categories = ["All", "Programming", "Graphic Design", "Marketing", "Entrepreneurship", "Data Analysis"];
  const visible =
    categoryFilter === "All"
      ? challenges
      : challenges.filter((c) => c.category === categoryFilter);

  const completedIds = new Set(submissions.map((s) => s.challenge_id));
  const enjoyedList = submissions.filter((s) => s.enjoyed);
  const nextCareers = Array.from(
    new Set(enjoyedList.flatMap((s) => s.related_career_slugs))
  );

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Hands-On Exploration, Not Definitive Aptitude Testing">
        Try beginner-friendly tasks across five real-world domains before committing to a degree.
        Notice what feels energizing or frustrating — both discoveries are valuable!
      </DisclaimerBanner>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {toast}
        </div>
      )}

      {/* Results Summary Strip */}
      {isStudent && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card padding="p-4">
            <p className="text-xs text-slate-500">Completed Challenges</p>
            <p className="mt-1 text-2xl font-bold text-[#111827]">
              {completedIds.size} / {challenges.length}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-slate-500">Activities You Enjoyed</p>
            <p className="mt-1 text-sm font-semibold text-[#111827]">
              {enjoyedList.length > 0
                ? Array.from(new Set(enjoyedList.map((e) => e.category))).join(", ")
                : "Complete a task to see"}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-slate-500">Careers Connected to Your Enjoyment</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {nextCareers.length > 0 ? (
                nextCareers.map((slug) => (
                  <Link
                    key={slug}
                    href={`/careers?highlight=${slug}`}
                    className="rounded-lg bg-[#F3E8FF] px-2.5 py-1 text-xs font-semibold text-[#6D28D9] hover:bg-[#E9D5FF]"
                  >
                    {slug.replace(/-/g, " ")}
                  </Link>
                ))
              ) : (
                <span className="text-xs text-slate-400">Reflect on 1+ challenge</span>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={categoryFilter === cat ? "primary" : "outline"}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Challenge Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((ch) => {
          const isDone = completedIds.has(ch.id);
          return (
            <Card key={ch.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="violet">{ch.category}</Badge>
                    <Badge tone="neutral">{ch.difficulty}</Badge>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {ch.estimated_minutes} min
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#111827]">{ch.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{ch.instructions}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                {isDone ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Completed
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Not attempted yet</span>
                )}

                {isStudent ? (
                  <Button size="sm" onClick={() => openChallenge(ch)}>
                    <FlaskConical className="h-4 w-4" />
                    {isDone ? "Try Again" : "Start Challenge"}
                  </Button>
                ) : (
                  <Link
                    href="/login"
                    className="text-xs font-semibold text-[#7C3AED] hover:underline"
                  >
                    Sign in to try challenge →
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Past Reflections */}
      {isStudent && submissions.length > 0 && (
        <Card className="space-y-3">
          <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#7C3AED]" />
            Your Testing Lab Reflections
          </h3>
          <div className="space-y-2.5">
            {submissions.map((s) => (
              <div
                key={s.submission_id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#111827]">
                    {s.challenge_title} ({s.category})
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.enjoyed ? "success" : "neutral"}>
                      {s.enjoyed ? "Enjoyed" : "Not my favorite"}
                    </Badge>
                    <Badge tone="neutral">Difficulty: {s.difficulty_rating}/5</Badge>
                  </div>
                </div>
                <p className="text-slate-600">
                  <strong>Learned:</strong> {s.learned_notes}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Interactive Challenge Modal */}
      <Modal
        open={Boolean(activeChallenge)}
        onClose={() => setActiveChallenge(null)}
        title={activeChallenge?.title || ""}
        subtitle={`${activeChallenge?.category || ""} • ${activeChallenge?.estimated_minutes || 10} min`}
        maxWidth="max-w-2xl"
      >
        {activeChallenge && (
          <form onSubmit={submitChallenge} className="space-y-5 text-sm">
            {activeChallenge.interactive_prompt.scenario && (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs leading-relaxed text-slate-700">
                <strong>Scenario:</strong> {activeChallenge.interactive_prompt.scenario}
              </div>
            )}

            {/* Live Graphic Design Poster Preview */}
            {activeChallenge.category === "Graphic Design" && (
              <div
                className={`rounded-2xl p-6 text-center transition-colors ${
                  taskValues.palette_choice?.includes("Deep Navy")
                    ? "bg-[#172554] text-white"
                    : taskValues.palette_choice?.includes("Neon")
                      ? "bg-yellow-300 text-pink-200"
                      : "bg-white border border-slate-200 text-[#111827]"
                }`}
              >
                <span className="inline-block rounded-full bg-[#7C3AED] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  Live Poster Hierarchy Preview
                </span>
                <p className="mt-3 text-xl font-bold">
                  {taskValues.headline_text || "Discover Your Degree & Career Path"}
                </p>
                <p className="mt-1 text-xs opacity-80">
                  Saturday 10:00 AM • Main College Auditorium
                </p>
              </div>
            )}

            {/* Live Data Analysis Mini Dataset */}
            {activeChallenge.interactive_prompt.dataset && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#172554] text-white">
                    <tr>
                      <th className="px-3 py-2">Student</th>
                      <th className="px-3 py-2">Stream</th>
                      <th className="px-3 py-2">Math Score</th>
                      <th className="px-3 py-2">Applied Scholarship</th>
                      <th className="px-3 py-2">Completed Project</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeChallenge.interactive_prompt.dataset.map((row, idx) => (
                      <tr key={idx} className="odd:bg-white even:bg-slate-50">
                        <td className="px-3 py-2 font-medium">{String(row.student)}</td>
                        <td className="px-3 py-2">{String(row.stream)}</td>
                        <td className="px-3 py-2">{String(row.math_score)}</td>
                        <td className="px-3 py-2">{String(row.applied_scholarship)}</td>
                        <td className="px-3 py-2">{String(row.completed_project)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Task Inputs */}
            <div className="space-y-3">
              {(activeChallenge.interactive_prompt.tasks || []).map((task) => (
                <div key={task.key}>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    {task.label}
                  </label>
                  {task.type === "select" ? (
                    <Select
                      value={taskValues[task.key] || ""}
                      onChange={(e) =>
                        setTaskValues((p) => ({ ...p, [task.key]: e.target.value }))
                      }
                    >
                      {(task.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  ) : task.type === "textarea" ? (
                    <Textarea
                      rows={3}
                      value={taskValues[task.key] || ""}
                      onChange={(e) =>
                        setTaskValues((p) => ({ ...p, [task.key]: e.target.value }))
                      }
                      placeholder={task.placeholder}
                      required
                    />
                  ) : (
                    <Input
                      value={taskValues[task.key] || ""}
                      onChange={(e) =>
                        setTaskValues((p) => ({ ...p, [task.key]: e.target.value }))
                      }
                      placeholder={task.placeholder}
                      required
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Reflection Section */}
            <div className="rounded-2xl border border-[#E9D5FF] bg-[#F3E8FF]/40 p-4 space-y-3">
              <p className="text-xs font-bold text-[#172554]">
                Post-Challenge Reflection (Connects to Your Recommendations)
              </p>

              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <label className="mb-1 block font-semibold">1. Did you enjoy it?</label>
                  <Select
                    value={enjoyed ? "yes" : "no"}
                    onChange={(e) => setEnjoyed(e.target.value === "yes")}
                  >
                    <option value="yes">Yes, I enjoyed it</option>
                    <option value="no">Not really</option>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">2. How difficult was it? (1–5)</label>
                  <Select
                    value={difficultyRating}
                    onChange={(e) => setDifficultyRating(Number(e.target.value))}
                  >
                    <option value={1}>1 — Very Easy</option>
                    <option value={2}>2 — Easy</option>
                    <option value={3}>3 — Moderate</option>
                    <option value={4}>4 — Challenging</option>
                    <option value={5}>5 — Very Hard</option>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">3. Try something similar again?</label>
                  <Select
                    value={tryAgain ? "yes" : "no"}
                    onChange={(e) => setTryAgain(e.target.value === "yes")}
                  >
                    <option value="yes">Yes, definitely</option>
                    <option value="no">Probably not</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  4. What did you learn about this field or yourself?
                </label>
                <Textarea
                  rows={2}
                  value={learnedNotes}
                  onChange={(e) => setLearnedNotes(e.target.value)}
                  placeholder="e.g., I enjoyed spotting the logic mistake and want to try more Python..."
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setActiveChallenge(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Submit Task & Save Reflection
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
