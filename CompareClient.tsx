"use client";

import React, { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Select,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import { BookmarkCheck, Columns3 } from "lucide-react";

interface CareerOption {
  id: number;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  day_to_day: string;
  education_requirements: string;
  required_skills: string[];
  work_environment: string;
  related_degree_slugs: string[];
  learning_pathways: string[];
  potential_challenges: string[];
  opportunities_to_explore: string[];
}

interface SavedComparison {
  id: number;
  title: string;
  career_ids: number[];
  notes: string;
  created_at: string;
}

export function CompareClient({ initialIds }: { initialIds: number[] }) {
  const [careers, setCareers] = useState<CareerOption[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>(initialIds.slice(0, 3));
  const [savedList, setSavedList] = useState<SavedComparison[]>([]);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function loadAll() {
    setLoading(true);
    const [cRes, cmpRes] = await Promise.all([
      fetch("/api/careers"),
      fetch("/api/comparisons"),
    ]);
    const cData = await cRes.json();
    const list = (cData.careers || []) as CareerOption[];
    setCareers(list);
    if (selectedIds.length === 0 && list.length >= 2) {
      setSelectedIds([list[0].id, list[1].id]);
    }
    if (cmpRes.ok) {
      const cmpData = await cmpRes.json();
      setSavedList(cmpData.comparisons || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const comparedCareers = selectedIds
    .map((id) => careers.find((c) => c.id === id))
    .filter((c): c is CareerOption => Boolean(c));

  function setSlot(slotIndex: number, careerId: number) {
    setSelectedIds((prev) => {
      const copy = [...prev];
      if (!careerId) {
        copy.splice(slotIndex, 1);
        return copy;
      }
      copy[slotIndex] = careerId;
      return Array.from(new Set(copy)).slice(0, 3);
    });
  }

  async function saveComparison(e: React.FormEvent) {
    e.preventDefault();
    if (comparedCareers.length < 2) return;
    setSaving(true);
    setFeedback("");
    const res = await fetch("/api/comparisons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim() || comparedCareers.map((c) => c.title).join(" vs "),
        career_ids: comparedCareers.map((c) => c.id),
        notes,
      }),
    });
    if (res.ok) {
      setTitle("");
      setNotes("");
      setFeedback("Comparison saved to your account.");
      const cmpRes = await fetch("/api/comparisons");
      if (cmpRes.ok) {
        const cmpData = await cmpRes.json();
        setSavedList(cmpData.comparisons || []);
      }
    }
    setSaving(false);
  }

  if (loading) return <LoadingState label="Loading Career Comparison Tool..." />;

  const rows: Array<{ label: string; render: (c: CareerOption) => React.ReactNode }> = [
    { label: "Description", render: (c) => c.short_description },
    { label: "Day-to-Day Responsibilities", render: (c) => c.day_to_day },
    { label: "Required Education", render: (c) => c.education_requirements },
    {
      label: "Core Skills",
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.required_skills.map((s) => (
            <Badge key={s} tone="violet">
              {s}
            </Badge>
          ))}
        </div>
      ),
    },
    { label: "Work Environment", render: (c) => c.work_environment },
    {
      label: "Related Degrees",
      render: (c) => c.related_degree_slugs.map((s) => s.replace(/-/g, " ").toUpperCase()).join(", "),
    },
    {
      label: "Learning Pathways",
      render: (c) => (
        <ul className="list-disc pl-4 space-y-1">
          {c.learning_pathways.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ),
    },
    {
      label: "Possible Challenges",
      render: (c) => (
        <ul className="list-disc pl-4 space-y-1">
          {c.potential_challenges.map((ch) => (
            <li key={ch}>{ch}</li>
          ))}
        </ul>
      ),
    },
    {
      label: "Opportunities to Explore",
      render: (c) => (
        <ul className="list-disc pl-4 space-y-1">
          {c.opportunities_to_explore.map((op) => (
            <li key={op}>{op}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Honest Side-by-Side Comparison">
        Compare up to 3 careers across actual work, skills, degrees, pathways, and challenges.
        MANZIVO intentionally avoids inventing unverified salary or job-placement percentages.
      </DisclaimerBanner>

      <Card padding="p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((slot) => (
            <div key={slot}>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Career Option {slot + 1} {slot === 2 ? "(Optional)" : ""}
              </label>
              <Select
                value={selectedIds[slot] ?? ""}
                onChange={(e) => setSlot(slot, Number(e.target.value))}
              >
                {slot === 2 && <option value="">— None —</option>}
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.category})
                  </option>
                ))}
              </Select>
            </div>
          ))}
        </div>
      </Card>

      {comparedCareers.length < 2 ? (
        <EmptyState
          icon={<Columns3 className="h-6 w-6" />}
          title="Select at least 2 careers to compare"
          description="Pick two or three careers above to examine them side by side."
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#172554] text-white">
                  <th className="w-48 px-5 py-4 font-semibold">Dimension</th>
                  {comparedCareers.map((c) => (
                    <th key={c.id} className="px-5 py-4 font-semibold">
                      <span className="block text-[11px] font-medium text-[#E9D5FF]">
                        {c.category}
                      </span>
                      {c.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row) => (
                  <tr key={row.label} className="align-top odd:bg-white even:bg-[#F8FAFC]">
                    <td className="px-5 py-4 font-semibold text-[#111827]">{row.label}</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="px-5 py-4 leading-relaxed text-slate-700">
                        {row.render(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <h3 className="text-base font-bold text-[#111827]">Save This Comparison</h3>
          <p className="mt-1 text-xs text-slate-500">
            Save your notes so you can revisit this decision or discuss it with a counsellor.
          </p>
          {feedback && (
            <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
              {feedback}
            </div>
          )}
          <form onSubmit={saveComparison} className="mt-4 space-y-3">
            <Input
              placeholder="Comparison title (e.g., SE vs Data Analytics)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              placeholder="Personal takeaway or question..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" loading={saving} disabled={comparedCareers.length < 2}>
              <BookmarkCheck className="h-4 w-4" />
              Save Comparison
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-6">
          <h3 className="text-base font-bold text-[#111827]">Saved Comparisons</h3>
          {savedList.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No saved comparisons yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {savedList.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111827]">{s.title}</p>
                    {s.notes && <p className="truncate text-xs text-slate-500">{s.notes}</p>}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedIds(s.career_ids.slice(0, 3))}
                  >
                    Load
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
