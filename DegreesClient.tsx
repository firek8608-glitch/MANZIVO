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
import { ExternalLink, GraduationCap, Search, AlertCircle } from "lucide-react";

interface UniversityRef {
  uni_id: number;
  name: string;
  short_name: string;
  city: string;
  province: string;
  sector: string;
  website_url: string;
  verification_status: string;
}

interface DegreeItem {
  id: number;
  slug: string;
  name: string;
  field_of_study: string;
  duration_years: string;
  subjects_covered: string[];
  typical_admission_requirements: string;
  related_career_slugs: string[];
  skills_developed: string[];
  verification_status: string;
  verification_note: string;
  universities: UniversityRef[];
}

export function DegreesClient() {
  const [degrees, setDegrees] = useState<DegreeItem[]>([]);
  const [fields, setFields] = useState<string[]>([]);
  const [field, setField] = useState("All");
  const [city, setCity] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadDegrees() {
    setLoading(true);
    const params = new URLSearchParams();
    if (field !== "All") params.set("field", field);
    if (city !== "all") params.set("city", city);
    if (q.trim()) params.set("q", q.trim());

    const res = await fetch(`/api/degrees?${params.toString()}`);
    const data = await res.json();
    setDegrees(data.degrees || []);
    setFields(data.fields || []);
    setLoading(false);
  }

  useEffect(() => {
    loadDegrees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field, city]);

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Verify Official University Admissions" tone="amber">
        Admission formulas, entry tests (NET, NU Test, ECAT, NAT, LCAT), and campus-specific
        offerings change yearly. Every degree card clearly marks items that need verification on
        official university portals before applying.
      </DisclaimerBanner>

      <Card padding="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search degree, subject, or Pakistani university..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") loadDegrees();
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select value={field} onChange={(e) => setField(e.target.value)}>
              <option value="All">All Fields of Study</option>
              {fields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="all">All Cities</option>
              <option value="lahore">Lahore</option>
              <option value="islamabad">Islamabad</option>
              <option value="karachi">Karachi</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Button variant="outline" className="w-full" onClick={loadDegrees}>
              Filter
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingState label="Loading university degrees..." />
      ) : degrees.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="No degrees matched your filters"
          description="Try broadening your city or field filter to inspect all Pakistani degree pathways."
        />
      ) : (
        <div className="space-y-4">
          {degrees.map((deg) => (
            <Card key={deg.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="navy">{deg.field_of_study}</Badge>
                    <Badge tone="neutral">{deg.duration_years}</Badge>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[#111827]">{deg.name}</h2>
                </div>
                <Badge
                  tone={
                    deg.verification_status.startsWith("Needs Verification")
                      ? "warning"
                      : "violet"
                  }
                >
                  <AlertCircle className="h-3 w-3" />
                  {deg.verification_status}
                </Badge>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-[#111827]">Typical Subjects Covered</p>
                  <div className="flex flex-wrap gap-1.5">
                    {deg.subjects_covered.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                  <p className="pt-2 font-semibold text-[#111827]">Skills Developed</p>
                  <div className="flex flex-wrap gap-1.5">
                    {deg.skills_developed.map((sk) => (
                      <Badge key={sk} tone="violet">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-[#111827]">
                    Typical Admission Requirements
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {deg.typical_admission_requirements}
                  </p>
                  <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                    <strong>Verification Note:</strong> {deg.verification_note}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pakistani Universities to Verify Directly
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {deg.universities.map((u) => (
                    <a
                      key={u.uni_id}
                      href={u.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs hover:border-[#7C3AED] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#111827]">
                          {u.short_name} ({u.sector})
                        </p>
                        <p className="truncate text-[11px] text-slate-500">{u.city}</p>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                    </a>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
