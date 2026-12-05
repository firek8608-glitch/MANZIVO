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
  Textarea,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import { CalendarClock, Check, Plus, Trash2, X, Lock, Send } from "lucide-react";

interface CounsellorSlot {
  id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  slot_label: string;
}

interface CounsellorAppt {
  id: number;
  student_name: string;
  student_education: string | null;
  slot_date: string;
  slot_time: string;
  consultation_type: string;
  student_concern: string;
  status: "pending" | "accepted" | "declined" | "cancelled" | "completed";
  private_counsellor_notes: string;
  approved_summary: {
    summary: {
      student_interests?: string[];
      careers_explored?: string[];
      skills_and_strengths?: string[];
      open_questions?: string[];
      guidance_needed?: string;
    };
    approved_at: string;
  } | null;
  recommendations: Array<{
    id: number;
    recommendations_text: string;
    next_steps: string[];
  }>;
}

export function CounsellorDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [slots, setSlots] = useState<CounsellorSlot[]>([]);
  const [appointments, setAppointments] = useState<CounsellorAppt[]>([]);
  const [tab, setTab] = useState<"appointments" | "availability" | "profile">("appointments");

  // Profile form state
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [yearsExp, setYearsExp] = useState(0);
  const [specializationsText, setSpecializationsText] = useState("");
  const [languagesText, setLanguagesText] = useState("");
  const [formatsText, setFormatsText] = useState("");
  const [pricing, setPricing] = useState("");

  // New slot state
  const [dayOfWeek, setDayOfWeek] = useState("Friday");
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("16:30");

  // Private notes & recommendation drafts keyed by appointment ID
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [recTextDraft, setRecTextDraft] = useState<Record<number, string>>({});
  const [nextStepsDraft, setNextStepsDraft] = useState<Record<number, string>>({});
  const [toast, setToast] = useState("");

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch("/api/counsellor/dashboard");
    const data = await res.json();
    if (data.profile) {
      setProfile(data.profile);
      setDisplayName(String(data.profile.display_name || ""));
      setBio(String(data.profile.bio || ""));
      setQualifications(String(data.profile.qualifications || ""));
      setYearsExp(Number(data.profile.years_experience || 0));
      setSpecializationsText((data.profile.specializations || []).join(", "));
      setLanguagesText((data.profile.languages || []).join(", "));
      setFormatsText((data.profile.consultation_formats || []).join(", "));
      setPricing(String(data.profile.pricing_pkr || ""));
    }
    setSlots(data.slots || []);
    const appts = (data.appointments || []) as CounsellorAppt[];
    setAppointments(appts);
    const notesInit: Record<number, string> = {};
    appts.forEach((a) => {
      notesInit[a.id] = a.private_counsellor_notes || "";
    });
    setNotesDraft(notesInit);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function runAppointmentAction(
    appointment_id: number,
    action: "accept" | "decline" | "complete"
  ) {
    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, appointment_id }),
    });
    notify(`Appointment ${action}ed.`);
    await loadDashboard();
  }

  async function savePrivateNotes(appointment_id: number) {
    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_notes",
        appointment_id,
        private_counsellor_notes: notesDraft[appointment_id] || "",
      }),
    });
    notify("Private counsellor notes saved (hidden from student).");
  }

  async function sendRecommendation(appointment_id: number) {
    const text = (recTextDraft[appointment_id] || "").trim();
    if (!text) return;
    const steps = (nextStepsDraft[appointment_id] || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_recommendation",
        appointment_id,
        recommendations_text: text,
        next_steps: steps,
      }),
    });
    setRecTextDraft((p) => ({ ...p, [appointment_id]: "" }));
    setNextStepsDraft((p) => ({ ...p, [appointment_id]: "" }));
    notify("Student-visible recommendation published.");
    await loadDashboard();
  }

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_slot",
        day_of_week: dayOfWeek,
        start_time: startTime,
        end_time: endTime,
        slot_label: `${dayOfWeek.slice(0, 3)} ${startTime} - ${endTime} PKT`,
      }),
    });
    notify("Availability slot added.");
    await loadDashboard();
  }

  async function deleteSlot(slot_id: number) {
    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_slot", slot_id }),
    });
    await loadDashboard();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/counsellor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_profile",
        display_name: displayName,
        bio,
        qualifications,
        years_experience: yearsExp,
        specializations: specializationsText.split(",").map((s) => s.trim()).filter(Boolean),
        languages: languagesText.split(",").map((s) => s.trim()).filter(Boolean),
        consultation_formats: formatsText.split(",").map((s) => s.trim()).filter(Boolean),
        pricing_pkr: pricing,
      }),
    });
    notify("Counsellor profile updated.");
    await loadDashboard();
  }

  if (loading) return <LoadingState label="Loading Counsellor Dashboard..." />;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Counsellor Privacy & Access Boundary">
        You only see student-approved AI summaries and booking concerns. Keep private session notes
        in the <strong>Private Counsellor Notes</strong> box (never visible to students), and share
        actionable guidance via <strong>Student-Visible Recommendations</strong>.
      </DisclaimerBanner>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={tab === "appointments" ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab("appointments")}
          >
            Appointments ({appointments.length})
          </Button>
          <Button
            variant={tab === "availability" ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab("availability")}
          >
            Availability ({slots.length})
          </Button>
          <Button
            variant={tab === "profile" ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab("profile")}
          >
            Edit Profile
          </Button>
        </div>

        {profile && (
          <Badge tone={profile.verification_status === "verified" ? "success" : "warning"}>
            Status: {String(profile.verification_status)}
          </Badge>
        )}
      </div>

      {tab === "appointments" && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="h-6 w-6" />}
              title="No appointment requests yet"
              description="Student consultation requests will appear here once submitted."
            />
          ) : (
            appointments.map((appt) => (
              <Card key={appt.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          appt.status === "completed"
                            ? "success"
                            : appt.status === "accepted"
                              ? "violet"
                              : appt.status === "pending"
                                ? "warning"
                                : "neutral"
                        }
                      >
                        {appt.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-slate-500">{appt.consultation_type}</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#111827]">
                      {appt.student_name}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({appt.student_education || "Student"})
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {appt.slot_date} • {appt.slot_time}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {appt.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => runAppointmentAction(appt.id, "accept")}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => runAppointmentAction(appt.id, "decline")}
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </Button>
                      </>
                    )}
                    {appt.status === "accepted" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => runAppointmentAction(appt.id, "complete")}
                      >
                        Mark Session Completed
                      </Button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] p-3 text-xs text-slate-700">
                  <strong>Student&apos;s Concern:</strong> {appt.student_concern}
                </div>

                {appt.approved_summary && (
                  <div className="rounded-xl border border-[#E9D5FF] bg-[#F3E8FF]/40 p-4 text-xs space-y-1.5">
                    <p className="font-bold text-[#172554]">
                      Student-Approved AI Handoff Summary
                    </p>
                    <p>
                      <strong>Interests:</strong>{" "}
                      {(appt.approved_summary.summary.student_interests || []).join(", ")}
                    </p>
                    <p>
                      <strong>Careers Explored:</strong>{" "}
                      {(appt.approved_summary.summary.careers_explored || []).join(", ")}
                    </p>
                    <p>
                      <strong>Open Questions:</strong>{" "}
                      {(appt.approved_summary.summary.open_questions || []).join(" | ")}
                    </p>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Private Counsellor Notes */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      Private Counsellor Notes (Never Visible to Student)
                    </p>
                    <Textarea
                      rows={3}
                      value={notesDraft[appt.id] || ""}
                      onChange={(e) =>
                        setNotesDraft((p) => ({ ...p, [appt.id]: e.target.value }))
                      }
                      placeholder="Internal observations..."
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => savePrivateNotes(appt.id)}
                    >
                      Save Private Notes
                    </Button>
                  </div>

                  {/* Student-Visible Recommendations */}
                  <div className="rounded-xl border border-[#E9D5FF] bg-white p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#6D28D9]">
                      Student-Visible Recommendations & Next Steps
                    </p>
                    <Textarea
                      rows={2}
                      value={recTextDraft[appt.id] || ""}
                      onChange={(e) =>
                        setRecTextDraft((p) => ({ ...p, [appt.id]: e.target.value }))
                      }
                      placeholder="Clear summary & guidance for the student..."
                    />
                    <Textarea
                      rows={2}
                      value={nextStepsDraft[appt.id] || ""}
                      onChange={(e) =>
                        setNextStepsDraft((p) => ({ ...p, [appt.id]: e.target.value }))
                      }
                      placeholder="Next steps (one per line)..."
                    />
                    <Button size="sm" onClick={() => sendRecommendation(appt.id)}>
                      <Send className="h-3.5 w-3.5" />
                      Share With Student
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "availability" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h3 className="text-base font-bold text-[#111827]">Add Weekly Slot</h3>
            <form onSubmit={addSlot} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Day of Week</label>
                <Select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
                    (d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    )
                  )}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Start Time</label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">End Time</label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit">
                <Plus className="h-4 w-4" />
                Add Slot
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-[#111827]">Current Weekly Slots</h3>
            <div className="mt-4 space-y-2">
              {slots.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                >
                  <span>{s.slot_label}</span>
                  <button
                    onClick={() => deleteSlot(s.id)}
                    className="rounded-lg p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label="Delete slot"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "profile" && (
        <Card className="max-w-2xl">
          <h3 className="text-base font-bold text-[#111827]">Manage Counsellor Profile</h3>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Display Name</label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Qualifications</label>
              <Input
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Bio</label>
              <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Years Experience</label>
                <Input
                  type="number"
                  min={0}
                  value={yearsExp}
                  onChange={(e) => setYearsExp(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Pricing</label>
                <Input value={pricing} onChange={(e) => setPricing(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Specializations (comma-separated)
              </label>
              <Input
                value={specializationsText}
                onChange={(e) => setSpecializationsText(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Languages</label>
                <Input value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Consultation Formats</label>
                <Input value={formatsText} onChange={(e) => setFormatsText(e.target.value)} />
              </div>
            </div>
            <Button type="submit">Save Counsellor Profile</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
