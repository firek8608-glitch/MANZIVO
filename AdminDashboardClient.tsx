"use client";

import React, { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { ShieldCheck, Plus } from "lucide-react";

interface AdminUser {
  id: number;
  email: string;
  role: string;
  full_name: string;
  age_group: string;
  guardian_consent: number;
  is_active: number;
}

interface AdminCounsellor {
  user_id: number;
  display_name: string;
  email: string;
  qualifications: string;
  is_demo: number;
  verification_status: "demo" | "pending" | "verified" | "rejected";
}

interface AdminAppointment {
  id: number;
  student_name: string;
  counsellor_name: string;
  slot_date: string;
  slot_time: string;
  consultation_type: string;
  status: string;
}

interface AdminOpportunity {
  id: number;
  title: string;
  organization: string;
  category: string;
  deadline: string;
  is_demo: number;
  is_active: number;
}

interface AdminChallenge {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  estimated_minutes: number;
  is_active: number;
}

export function AdminDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    "users" | "counsellors" | "appointments" | "opportunities" | "challenges"
  >("counsellors");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [counsellors, setCounsellors] = useState<AdminCounsellor[]>([]);
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [opportunities, setOpportunities] = useState<AdminOpportunity[]>([]);
  const [challenges, setChallenges] = useState<AdminChallenge[]>([]);
  const [toast, setToast] = useState("");

  // New opportunity form
  const [oppTitle, setOppTitle] = useState("");
  const [oppOrg, setOppOrg] = useState("");
  const [oppCat, setOppCat] = useState("Scholarships");
  const [oppDesc, setOppDesc] = useState("");
  const [oppElig, setOppElig] = useState("Intermediate students in Pakistan");
  const [oppLevel, setOppLevel] = useState("Intermediate");
  const [oppLoc, setOppLoc] = useState("Pakistan");
  const [oppMode, setOppMode] = useState<"Remote" | "Onsite" | "Hybrid">("Remote");
  const [oppDeadline, setOppDeadline] = useState("2027-06-30");
  const [oppUrl, setOppUrl] = useState("https://www.hec.gov.pk");

  async function loadAdmin() {
    setLoading(true);
    const res = await fetch("/api/admin/overview");
    const data = await res.json();
    setUsers(data.users || []);
    setCounsellors(data.counsellors || []);
    setAppointments(data.appointments || []);
    setOpportunities(data.opportunities || []);
    setChallenges(data.challenges || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  async function adminAction(payload: Record<string, unknown>, msg: string) {
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setToast(msg);
      setTimeout(() => setToast(""), 2500);
      await loadAdmin();
    }
  }

  async function createOpportunity(e: React.FormEvent) {
    e.preventDefault();
    await adminAction(
      {
        action: "create_opportunity",
        title: oppTitle,
        organization: oppOrg,
        category: oppCat,
        description: oppDesc,
        eligibility: oppElig,
        education_level: oppLevel,
        location: oppLoc,
        work_mode: oppMode,
        deadline: oppDeadline,
        official_url: oppUrl,
        is_demo: true,
      },
      "New opportunity listing created."
    );
    setOppTitle("");
    setOppOrg("");
    setOppDesc("");
  }

  if (loading) return <LoadingState label="Loading Admin Console..." />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="p-4">
          <p className="text-xs text-slate-500">Registered Users</p>
          <p className="mt-1 text-2xl font-bold text-[#111827]">{users.length}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-slate-500">Counsellors</p>
          <p className="mt-1 text-2xl font-bold text-[#111827]">{counsellors.length}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-slate-500">Total Appointments</p>
          <p className="mt-1 text-2xl font-bold text-[#111827]">{appointments.length}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-slate-500">Opportunities & Lab Tasks</p>
          <p className="mt-1 text-2xl font-bold text-[#111827]">
            {opportunities.length} / {challenges.length}
          </p>
        </Card>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "counsellors", label: "Counsellor Verification" },
            { key: "users", label: "Users & Students" },
            { key: "appointments", label: "Appointments" },
            { key: "opportunities", label: "Opportunity Listings" },
            { key: "challenges", label: "Testing Lab Challenges" },
          ] as const
        ).map((t) => (
          <Button
            key={t.key}
            size="sm"
            variant={tab === t.key ? "primary" : "outline"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "counsellors" && (
        <div className="space-y-3">
          {counsellors.map((c) => (
            <Card key={c.user_id} padding="p-5" className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#111827]">{c.display_name}</h3>
                  <Badge tone={c.verification_status === "verified" ? "success" : "warning"}>
                    {c.verification_status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">{c.email}</p>
                <p className="mt-1 text-xs text-slate-700">{c.qualifications}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    adminAction(
                      {
                        action: "verify_counsellor",
                        counsellor_id: c.user_id,
                        verification_status: "verified",
                        is_demo: false,
                      },
                      "Counsellor marked verified."
                    )
                  }
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Mark Verified
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    adminAction(
                      {
                        action: "verify_counsellor",
                        counsellor_id: c.user_id,
                        verification_status: "demo",
                        is_demo: true,
                      },
                      "Counsellor set to Demo status."
                    )
                  }
                >
                  Set Demo
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "users" && (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Age / Consent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium">{u.full_name}</td>
                    <td className="px-4 py-3 text-slate-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.age_group} {u.guardian_consent ? "• Consent OK" : ""}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={u.is_active ? "success" : "danger"}>
                        {u.is_active ? "Active" : "Disabled"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== "admin" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            adminAction(
                              {
                                action: "toggle_user_active",
                                user_id: u.id,
                                is_active: !u.is_active,
                              },
                              `Updated ${u.full_name} account status.`
                            )
                          }
                        >
                          {u.is_active ? "Disable" : "Activate"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "appointments" && (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Counsellor</th>
                  <th className="px-4 py-3">Date & Slot</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-medium">{a.student_name}</td>
                    <td className="px-4 py-3">{a.counsellor_name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.slot_date} • {a.slot_time}
                    </td>
                    <td className="px-4 py-3">{a.consultation_type}</td>
                    <td className="px-4 py-3">
                      <Badge tone="violet">{a.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "opportunities" && (
        <div className="space-y-6">
          <Card>
            <h3 className="text-base font-bold text-[#111827]">Add Opportunity Listing</h3>
            <form onSubmit={createOpportunity} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Opportunity title"
                value={oppTitle}
                onChange={(e) => setOppTitle(e.target.value)}
                required
              />
              <Input
                placeholder="Organization"
                value={oppOrg}
                onChange={(e) => setOppOrg(e.target.value)}
                required
              />
              <Select value={oppCat} onChange={(e) => setOppCat(e.target.value)}>
                <option value="Scholarships">Scholarships</option>
                <option value="Internships">Internships</option>
                <option value="Competitions">Competitions</option>
                <option value="Online Learning">Online Learning</option>
                <option value="Training Programs">Training Programs</option>
                <option value="Student Development">Student Development</option>
              </Select>
              <Select
                value={oppMode}
                onChange={(e) => setOppMode(e.target.value as "Remote" | "Onsite" | "Hybrid")}
              >
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
              </Select>
              <Input
                placeholder="Eligibility"
                value={oppElig}
                onChange={(e) => setOppElig(e.target.value)}
                required
              />
              <Input
                placeholder="Education level"
                value={oppLevel}
                onChange={(e) => setOppLevel(e.target.value)}
                required
              />
              <Input
                placeholder="Location"
                value={oppLoc}
                onChange={(e) => setOppLoc(e.target.value)}
                required
              />
              <Input
                type="date"
                value={oppDeadline}
                onChange={(e) => setOppDeadline(e.target.value)}
                required
              />
              <Input
                className="sm:col-span-2"
                placeholder="Official URL (https://...)"
                value={oppUrl}
                onChange={(e) => setOppUrl(e.target.value)}
                required
              />
              <Textarea
                className="sm:col-span-2"
                rows={2}
                placeholder="Description"
                value={oppDesc}
                onChange={(e) => setOppDesc(e.target.value)}
                required
              />
              <div className="sm:col-span-2">
                <Button type="submit" size="sm">
                  <Plus className="h-4 w-4" />
                  Add Opportunity
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-2.5">
            {opportunities.map((o) => (
              <Card key={o.id} padding="p-4" className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#111827]">{o.title}</p>
                  <p className="text-xs text-slate-500">
                    {o.organization} • {o.category} • Deadline: {o.deadline}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    adminAction(
                      {
                        action: "toggle_opportunity",
                        opportunity_id: o.id,
                        is_active: !o.is_active,
                      },
                      "Opportunity visibility updated."
                    )
                  }
                >
                  {o.is_active ? "Hide Listing" : "Activate Listing"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "challenges" && (
        <div className="space-y-3">
          {challenges.map((ch) => (
            <Card key={ch.id} padding="p-4" className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#111827]">{ch.title}</p>
                <p className="text-xs text-slate-500">
                  {ch.category} • {ch.difficulty} • {ch.estimated_minutes} min
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  adminAction(
                    {
                      action: "toggle_challenge",
                      challenge_id: ch.id,
                      is_active: !ch.is_active,
                    },
                    "Challenge status updated."
                  )
                }
              >
                {ch.is_active ? "Disable Challenge" : "Enable Challenge"}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
