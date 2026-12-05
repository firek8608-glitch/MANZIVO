"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  LoadingState,
  Select,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import { ProgressBar } from "@/components/ui/charts";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

interface SkillItem {
  skill_name: string;
  category: string;
  level: "missing" | "learning" | "confident";
  self_reported_progress: number;
}

interface CareerBrief {
  id: number;
  title: string;
  category: string;
  learning_starting_points?: string[];
  learning_pathways?: string[];
}

export function SkillsClient({ initialCareerId }: { initialCareerId?: number }) {
  const [careers, setCareers] = useState<CareerBrief[]>([]);
  const [selectedCareerId, setSelectedCareerId] = useState<number>(initialCareerId || 0);
  const [careerDetail, setCareerDetail] = useState<CareerBrief | null>(null);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  async function loadSkills(careerId?: number) {
    setLoading(true);
    const param = careerId ? `?career_id=${careerId}` : "";
    const res = await fetch(`/api/skills${param}`);
    const data = await res.json();
    setCareers(data.careers || []);
    setCareerDetail(data.selectedCareer || null);
    if (data.selectedCareer?.id) setSelectedCareerId(data.selectedCareer.id);
    setSkills(data.skills || []);
    setLoading(false);
  }

  useEffect(() => {
    loadSkills(initialCareerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateSkill(skill: SkillItem, level: "missing" | "learning" | "confident", progress: number) {
    if (!careerDetail) return;
    setSavingKey(skill.skill_name);
    setSkills((prev) =>
      prev.map((s) =>
        s.skill_name === skill.skill_name
          ? { ...s, level, self_reported_progress: progress }
          : s
      )
    );
    await fetch("/api/skills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        career_id: careerDetail.id,
        skill_name: skill.skill_name,
        category: skill.category,
        level,
        self_reported_progress: progress,
      }),
    });
    setSavingKey(null);
  }

  if (loading) return <LoadingState label="Analyzing skills..." />;

  const alreadyHave = skills.filter((s) => s.level === "confident");
  const needToImprove = skills.filter((s) => s.level === "learning");
  const beginnerToLearn = skills.filter((s) => s.level === "missing");

  const avgProgress =
    skills.length > 0
      ? Math.round(
          skills.reduce((acc, s) => acc + s.self_reported_progress, 0) / skills.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Self-Reported Exploration Progress">
        Percentages here reflect <strong>your own self-reported comfort</strong> and completed
        activities—not professionally assessed proficiency scores. Update them as you practice!
      </DisclaimerBanner>

      <Card padding="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Select Career to Analyze
            </label>
            <Select
              value={selectedCareerId}
              onChange={(e) => {
                const nextId = Number(e.target.value);
                setSelectedCareerId(nextId);
                loadSkills(nextId);
              }}
            >
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.category})
                </option>
              ))}
            </Select>
          </div>
          <div className="w-full sm:w-72">
            <ProgressBar
              value={avgProgress}
              label="Self-Reported Readiness Overview"
              sublabel={`${avgProgress}%`}
            />
          </div>
        </div>
      </Card>

      {/* Three Buckets Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card padding="p-4" className="border-emerald-200/80 bg-emerald-50/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Skills You Already Have ({alreadyHave.length})
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
            {alreadyHave.length === 0 ? (
              <li className="text-slate-400">Mark skills you feel comfortable with below.</li>
            ) : (
              alreadyHave.map((s) => (
                <li key={s.skill_name} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>{s.skill_name}</span>
                </li>
              ))
            )}
          </ul>
        </Card>

        <Card padding="p-4" className="border-[#E9D5FF] bg-[#F3E8FF]/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
            Skills to Improve ({needToImprove.length})
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
            {needToImprove.length === 0 ? (
              <li className="text-slate-400">No skills currently marked as in-progress.</li>
            ) : (
              needToImprove.map((s) => (
                <li key={s.skill_name}>• {s.skill_name}</li>
              ))
            )}
          </ul>
        </Card>

        <Card padding="p-4" className="border-slate-200 bg-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Beginner Skills to Learn ({beginnerToLearn.length})
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
            {beginnerToLearn.length === 0 ? (
              <li className="text-slate-400">Great — all starter skills are started!</li>
            ) : (
              beginnerToLearn.map((s) => (
                <li key={s.skill_name}>• {s.skill_name}</li>
              ))
            )}
          </ul>
        </Card>
      </div>

      {/* Interactive Skill Sliders */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111827]">
            Update Your Self-Reported Skill Progress
          </h2>
          {savingKey && <span className="text-xs text-[#7C3AED]">Saving...</span>}
        </div>

        <div className="space-y-4">
          {skills.map((skill) => (
            <div
              key={skill.skill_name}
              className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge tone="neutral" className="mb-1">
                    {skill.category}
                  </Badge>
                  <p className="text-sm font-semibold text-[#111827]">{skill.skill_name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { key: "missing", label: "New to this", pct: 10 },
                      { key: "learning", label: "Practicing", pct: 50 },
                      { key: "confident", label: "Comfortable", pct: 85 },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateSkill(skill, opt.key, opt.pct)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium border cursor-pointer ${
                        skill.level === opt.key
                          ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={skill.self_reported_progress}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    const inferredLevel =
                      val >= 75 ? "confident" : val >= 30 ? "learning" : "missing";
                    updateSkill(skill, inferredLevel, val);
                  }}
                  className="w-full accent-[#7C3AED] cursor-pointer"
                />
                <span className="w-12 text-right text-xs font-semibold text-[#111827]">
                  {skill.self_reported_progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Suggested Projects & Resources */}
      {careerDetail && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Sparkles className="h-4 w-4 text-[#7C3AED]" />
              Suggested Beginner Projects & Starting Points
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              {(careerDetail.learning_starting_points || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/testing-lab"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                Try an activity in the Career Testing Lab <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-bold text-[#111827]">Recommended Learning Pathways</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
              {(careerDetail.learning_pathways || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/roadmap"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                Connect this to your Career Roadmap <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
