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
import { Award, Bookmark, ExternalLink, Search, CheckCircle2 } from "lucide-react";

interface Opportunity {
  id: number;
  title: string;
  organization: string;
  category: string;
  description: string;
  eligibility: string;
  education_level: string;
  location: string;
  work_mode: string;
  deadline: string;
  official_url: string;
  is_demo: boolean;
  verification_status: string;
  is_saved: boolean;
  tracking: { status: string; applied_at: string; notes: string } | null;
}

const CATEGORIES = [
  "All",
  "Scholarships",
  "Internships",
  "Competitions",
  "Online Learning",
  "Training Programs",
  "Student Development",
];

export function OpportunitiesClient({ isStudent }: { isStudent: boolean }) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("all");
  const [level, setLevel] = useState("all");
  const [q, setQ] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  async function loadOpportunities() {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (location !== "all") params.set("location", location);
    if (level !== "all") params.set("level", level);
    if (q.trim()) params.set("q", q.trim());

    const res = await fetch(`/api/opportunities?${params.toString()}`);
    const data = await res.json();
    setOpportunities(data.opportunities || []);
    setLoading(false);
  }

  useEffect(() => {
    loadOpportunities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, location, level]);

  async function handleSaveToggle(opp: Opportunity) {
    if (!isStudent) return;
    const action = opp.is_saved ? "unsave" : "save";
    await fetch("/api/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunity_id: opp.id, action }),
    });
    setOpportunities((prev) =>
      prev.map((o) => (o.id === opp.id ? { ...o, is_saved: !o.is_saved } : o))
    );
  }

  async function updateTracking(
    opp: Opportunity,
    status: "saved" | "applied" | "interviewing" | "accepted" | "rejected"
  ) {
    if (!isStudent) return;
    await fetch("/api/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        opportunity_id: opp.id,
        action: "track",
        status,
      }),
    });
    setToast(`Updated status for "${opp.title}" to ${status}.`);
    setTimeout(() => setToast(""), 2500);
    await loadOpportunities();
  }

  const visible = onlySaved ? opportunities.filter((o) => o.is_saved) : opportunities;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Verified Links & Active Listings Only" tone="amber">
        Expired opportunities are automatically hidden from active results. Sample/demo listings
        are clearly marked, and official portal references always require checking the organization&apos;s
        latest notice before applying.
      </DisclaimerBanner>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {toast}
        </div>
      )}

      <Card padding="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search scholarships, internships..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") loadOpportunities();
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">All Levels</option>
              <option value="intermediate">Intermediate</option>
              <option value="undergraduate">Undergraduate</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="all">All Locations</option>
              <option value="pakistan">Pakistan</option>
              <option value="lahore">Lahore</option>
              <option value="islamabad">Islamabad</option>
              <option value="global">Global / Remote</option>
            </Select>
          </div>
          <div className="md:col-span-1">
            <Button variant="outline" className="w-full" onClick={loadOpportunities}>
              Go
            </Button>
          </div>
        </div>

        {isStudent && (
          <div className="mt-3 flex items-center justify-end">
            <Button
              size="sm"
              variant={onlySaved ? "primary" : "outline"}
              onClick={() => setOnlySaved((v) => !v)}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Saved & Tracked ({opportunities.filter((o) => o.is_saved).length})
            </Button>
          </div>
        )}
      </Card>

      {loading ? (
        <LoadingState label="Searching active opportunities..." />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Award className="h-6 w-6" />}
          title="No active opportunities match these filters"
          description="Try clearing your search or switching categories."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((opp) => (
            <Card key={opp.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="navy">{opp.category}</Badge>
                    <Badge tone="neutral">{opp.work_mode}</Badge>
                  </div>
                  <Badge tone={opp.is_demo ? "warning" : "success"}>
                    {opp.verification_status}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#111827]">{opp.title}</h2>
                  <p className="text-xs font-medium text-[#7C3AED]">{opp.organization}</p>
                  <p className="mt-2 text-sm text-slate-600">{opp.description}</p>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-3 text-xs space-y-1 text-slate-700">
                  <p>
                    <strong>Eligibility:</strong> {opp.eligibility}
                  </p>
                  <p>
                    <strong>Education Level:</strong> {opp.education_level} •{" "}
                    <strong>Location:</strong> {opp.location}
                  </p>
                  <p>
                    <strong>Reference Deadline:</strong> {opp.deadline}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <a
                  href={opp.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                >
                  Official Link
                  <ExternalLink className="h-3.5 w-3.5 text-[#7C3AED]" />
                </a>

                {isStudent && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSaveToggle(opp)}
                      aria-label="Save opportunity"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          opp.is_saved ? "fill-[#7C3AED] text-[#7C3AED]" : "text-slate-400"
                        }`}
                      />
                    </Button>
                    <Select
                      className="w-36 py-1.5 text-xs"
                      value={opp.tracking?.status || ""}
                      onChange={(e) => {
                        if (e.target.value) {
                          updateTracking(
                            opp,
                            e.target.value as
                              | "saved"
                              | "applied"
                              | "interviewing"
                              | "accepted"
                              | "rejected"
                          );
                        }
                      }}
                    >
                      <option value="">Track status...</option>
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="interviewing">Interviewing</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Not Selected</option>
                    </Select>
                    {opp.tracking?.status === "applied" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
