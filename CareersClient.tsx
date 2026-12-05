"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  Select,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import {
  Bookmark,
  Briefcase,
  Columns3,
  Map as MapIcon,
  Search,
  Sparkles,
} from "lucide-react";

interface CareerItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  day_to_day: string;
  required_skills: string[];
  education_requirements: string;
  related_degree_slugs: string[];
  potential_challenges: string[];
  learning_starting_points: string[];
  work_environment: string;
  is_saved: boolean;
  recommendation: { match_score: number; explanation: string } | null;
}

export function CareersClient({
  isStudent,
  highlightSlug,
}: {
  isStudent: boolean;
  highlightSlug?: string;
}) {
  const router = useRouter();
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [onlySaved, setOnlySaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedCareer, setSelectedCareer] = useState<CareerItem | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [toast, setToast] = useState("");

  async function loadCareers() {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    const res = await fetch(`/api/careers?${params.toString()}`);
    const data = await res.json();
    const list = (data.careers || []) as CareerItem[];
    setCareers(list);
    setCategories(data.categories || []);
    if (highlightSlug) {
      const found = list.find((c) => c.slug === highlightSlug);
      if (found) setSelectedCareer(found);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadCareers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  async function toggleSave(career: CareerItem) {
    if (!isStudent) {
      router.push("/login");
      return;
    }
    const next = !career.is_saved;
    const res = await fetch("/api/careers/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ career_id: career.id, saved: next }),
    });
    if (res.ok) {
      setCareers((prev) =>
        prev.map((c) => (c.id === career.id ? { ...c, is_saved: next } : c))
      );
      if (selectedCareer?.id === career.id) {
        setSelectedCareer({ ...selectedCareer, is_saved: next });
      }
      setToast(next ? `Saved "${career.title}"` : `Removed "${career.title}" from saved`);
      setTimeout(() => setToast(""), 2500);
    }
  }

  async function addToRoadmap(career: CareerItem) {
    if (!isStudent) {
      router.push("/login");
      return;
    }
    const res = await fetch("/api/roadmaps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ career_id: career.id }),
    });
    if (res.ok) {
      setToast(`Created 7-stage roadmap for ${career.title}!`);
      setTimeout(() => setToast(""), 3000);
    }
  }

  function toggleCompare(id: number) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  const visibleCareers = onlySaved ? careers.filter((c) => c.is_saved) : careers;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Multiple Possibilities, Never One Box">
        Each career card explains what professionals actually do, required skills, education paths,
        and potential challenges. Recommendations are exploratory and do not guarantee admission or
        employment outcomes.
      </DisclaimerBanner>

      {toast && (
        <div className="rounded-xl border border-[#E9D5FF] bg-[#F3E8FF] px-4 py-2.5 text-xs font-semibold text-[#6D28D9]">
          {toast}
        </div>
      )}

      {/* Search & Filter Bar */}
      <Card padding="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search careers, skills, or keywords..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") loadCareers();
              }}
            />
          </div>
          <div className="w-full sm:w-52">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>
          <Button variant="outline" size="md" onClick={loadCareers}>
            Search
          </Button>
          {isStudent && (
            <Button
              variant={onlySaved ? "primary" : "outline"}
              size="md"
              onClick={() => setOnlySaved((v) => !v)}
            >
              <Bookmark className="h-4 w-4" />
              Saved ({careers.filter((c) => c.is_saved).length})
            </Button>
          )}
        </div>

        {compareIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F3E8FF]/60 px-4 py-2.5 text-xs">
            <span className="font-medium text-[#172554]">
              {compareIds.length} of 3 careers selected for side-by-side comparison
            </span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCompareIds([])}>
                Clear
              </Button>
              <Link
                href={`/compare?ids=${compareIds.join(",")}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
              >
                <Columns3 className="h-3.5 w-3.5" />
                Compare Selected
              </Link>
            </div>
          </div>
        )}
      </Card>

      {loading ? (
        <LoadingState label="Loading career possibilities..." />
      ) : visibleCareers.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No matching careers found"
          description="Try clearing your search or category filter to explore all career pathways."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleCareers.map((career) => {
            const isComparing = compareIds.includes(career.id);
            return (
              <Card key={career.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="navy">{career.category}</Badge>
                    {career.recommendation && (
                      <Badge tone="violet">
                        <Sparkles className="h-3 w-3" />
                        {career.recommendation.match_score}% pattern match
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#111827]">{career.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{career.short_description}</p>
                  </div>

                  {career.recommendation && (
                    <div className="rounded-xl bg-[#F3E8FF]/50 border border-[#E9D5FF] px-3.5 py-2.5 text-xs text-[#172554]">
                      <span className="font-semibold">Why explore this: </span>
                      {career.recommendation.explanation}
                    </div>
                  )}

                  <div className="text-xs text-slate-600 space-y-1.5">
                    <p>
                      <span className="font-semibold text-[#111827]">What professionals do: </span>
                      {career.day_to_day}
                    </p>
                    <p>
                      <span className="font-semibold text-[#111827]">Education path: </span>
                      {career.education_requirements}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {career.required_skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCareer(career)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant={isComparing ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => toggleCompare(career.id)}
                    >
                      <Columns3 className="h-3.5 w-3.5" />
                      {isComparing ? "Comparing" : "Compare"}
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSave(career)}
                      aria-label="Save career"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          career.is_saved ? "fill-[#7C3AED] text-[#7C3AED]" : "text-slate-400"
                        }`}
                      />
                    </Button>
                    {isStudent && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => addToRoadmap(career)}
                      >
                        <MapIcon className="h-3.5 w-3.5" />
                        Add Roadmap
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedCareer)}
        onClose={() => setSelectedCareer(null)}
        title={selectedCareer?.title || ""}
        subtitle={selectedCareer?.category}
        maxWidth="max-w-2xl"
      >
        {selectedCareer && (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{selectedCareer.short_description}</p>
            <div>
              <h4 className="font-semibold text-[#111827]">Day-to-Day Responsibilities</h4>
              <p className="mt-1 text-slate-600">{selectedCareer.day_to_day}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#111827]">Work Environment</h4>
              <p className="mt-1 text-slate-600">{selectedCareer.work_environment}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#111827]">Core Skills to Develop</h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedCareer.required_skills.map((s) => (
                  <Badge key={s} tone="violet">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-[#111827]">Education Requirements</h4>
              <p className="mt-1 text-slate-600">{selectedCareer.education_requirements}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#111827]">Potential Challenges to Consider</h4>
              <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                {selectedCareer.potential_challenges.map((ch) => (
                  <li key={ch}>{ch}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#111827]">Beginner Learning Starting Points</h4>
              <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600">
                {selectedCareer.learning_starting_points.map((lp) => (
                  <li key={lp}>{lp}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Link
                href={`/degrees`}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50"
              >
                Explore Related Degrees
              </Link>
              {isStudent && (
                <>
                  <Link
                    href={`/skills?career=${selectedCareer.id}`}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                  >
                    Analyze Skill Gap
                  </Link>
                  <Button size="sm" onClick={() => addToRoadmap(selectedCareer)}>
                    Add to My Roadmap
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
