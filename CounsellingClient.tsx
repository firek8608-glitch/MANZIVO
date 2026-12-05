"use client";

import React, { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { DisclaimerBanner } from "@/components/ui/brand";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MessageSquare,
  Star,
  Users,
} from "lucide-react";

interface Slot {
  id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  slot_label: string;
}

interface Counsellor {
  user_id: number;
  display_name: string;
  avatar_initials: string;
  bio: string;
  qualifications: string;
  years_experience: number;
  specializations: string[];
  languages: string[];
  consultation_formats: string[];
  pricing_pkr: string;
  is_demo: boolean;
  verification_status: string;
  availability: Slot[];
}

interface Appointment {
  id: number;
  counsellor_id: number;
  counsellor_name: string;
  counsellor_is_demo: boolean;
  slot_date: string;
  slot_time: string;
  consultation_type: string;
  student_concern: string;
  status: "pending" | "accepted" | "declined" | "cancelled" | "completed";
  student_feedback_rating: number | null;
  student_feedback_comment: string;
  approved_summary: {
    summary: Record<string, unknown>;
    student_approved: boolean;
  } | null;
  recommendations: Array<{
    id: number;
    recommendations_text: string;
    next_steps: string[];
    created_at: string;
  }>;
}

const STATUS_TONE: Record<Appointment["status"], "warning" | "success" | "danger" | "neutral" | "violet"> = {
  pending: "warning",
  accepted: "violet",
  declined: "danger",
  cancelled: "neutral",
  completed: "success",
};

export function CounsellingClient({
  isStudent,
  hasHandoffParam,
}: {
  isStudent: boolean;
  hasHandoffParam: boolean;
}) {
  const [counsellors, setCounsellors] = useState<Counsellor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [bookingCounsellor, setBookingCounsellor] = useState<Counsellor | null>(null);
  const [consultationType, setConsultationType] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState<number | "">("");
  const [slotDate, setSlotDate] = useState("2026-12-20");
  const [concern, setConcern] = useState("");
  const [step, setStep] = useState<"details" | "review">("details");
  const [handoffData, setHandoffData] = useState<{
    ai_conversation_id: number | null;
    summary: Record<string, unknown>;
  } | null>(null);
  const [attachHandoff, setAttachHandoff] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Feedback modal state
  const [feedbackAppt, setFeedbackAppt] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function loadAll() {
    setLoading(true);
    const cRes = await fetch("/api/counsellors");
    const cData = await cRes.json();
    setCounsellors(cData.counsellors || []);

    if (isStudent) {
      const aRes = await fetch("/api/appointments");
      if (aRes.ok) {
        const aData = await aRes.json();
        setAppointments(aData.appointments || []);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    const raw = sessionStorage.getItem("manzivo_approved_handoff");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setHandoffData(parsed);
        setAttachHandoff(true);
      } catch {
        // ignore malformed storage
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openBooking(c: Counsellor) {
    setBookingCounsellor(c);
    setConsultationType(c.consultation_formats[0] || "Video Call (30 min)");
    setSelectedSlotId(c.availability[0]?.id ?? "");
    setConcern("");
    setError("");
    setStep("details");
  }

  async function submitBooking() {
    if (!bookingCounsellor) return;
    setError("");
    setSubmitting(true);
    const chosenSlot = bookingCounsellor.availability.find(
      (s) => s.id === Number(selectedSlotId)
    );
    const slotTime = chosenSlot?.slot_label || "Flexible Afternoon Slot";

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        counsellor_id: bookingCounsellor.user_id,
        availability_id: chosenSlot?.id,
        slot_date: slotDate,
        slot_time: slotTime,
        consultation_type: consultationType,
        student_concern: concern,
        approved_summary:
          attachHandoff && handoffData
            ? {
                ai_conversation_id: handoffData.ai_conversation_id,
                summary: handoffData.summary,
                student_approved: true,
              }
            : undefined,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to submit appointment request.");
      setSubmitting(false);
      return;
    }

    if (attachHandoff) {
      sessionStorage.removeItem("manzivo_approved_handoff");
      setHandoffData(null);
      setAttachHandoff(false);
    }

    setBookingCounsellor(null);
    setSubmitting(false);
    setSuccessMsg(
      "Appointment request sent! Status is Pending until the counsellor reviews and accepts."
    );
    await loadAll();
  }

  async function cancelAppointment(id: number) {
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointment_id: id, action: "cancel" }),
    });
    await loadAll();
  }

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!feedbackAppt) return;
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointment_id: feedbackAppt.id,
        action: "feedback",
        rating,
        comment,
      }),
    });
    setFeedbackAppt(null);
    setComment("");
    await loadAll();
  }

  if (loading) return <LoadingState label="Loading Human Career Guidance..." />;

  return (
    <div className="space-y-6">
      <DisclaimerBanner title="Transparent Counsellor Profiles & Booking Status" tone="amber">
        Counsellor profiles below are <strong>clearly labelled Demo Profiles</strong> until real
        career counsellors complete verification. Requests start as <strong>Pending</strong> and
        are never confirmed until the counsellor accepts.
      </DisclaimerBanner>

      {hasHandoffParam && handoffData && (
        <div className="rounded-xl border border-[#E9D5FF] bg-[#F3E8FF] px-4 py-3 text-xs text-[#172554]">
          <strong>Approved AI Handoff Summary Ready:</strong> Select a counsellor below to attach
          your reviewed summary to your appointment request.
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {successMsg}
        </div>
      )}

      {/* Counsellor Directory */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#111827]">Available Career Counsellors</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {counsellors.map((c) => (
            <Card key={c.user_id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#172554] text-sm font-bold text-white">
                      {c.avatar_initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#111827]">{c.display_name}</h3>
                      <p className="text-xs text-slate-500">
                        {c.years_experience} yrs experience • {c.pricing_pkr}
                      </p>
                    </div>
                  </div>
                  <Badge tone={c.verification_status === "verified" ? "success" : "warning"}>
                    {c.is_demo ? "Demo Profile" : c.verification_status}
                  </Badge>
                </div>

                <p className="text-xs font-medium text-[#172554]">{c.qualifications}</p>
                <p className="text-sm leading-relaxed text-slate-600">{c.bio}</p>

                <div className="flex flex-wrap gap-1.5">
                  {c.specializations.map((sp) => (
                    <Badge key={sp} tone="violet">
                      {sp}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                  <div>
                    <span className="font-semibold text-[#111827]">Languages: </span>
                    {c.languages.join(", ")}
                  </div>
                  <div>
                    <span className="font-semibold text-[#111827]">Formats: </span>
                    {c.consultation_formats.join(", ")}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Weekly Availability Slots
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.availability.map((slot) => (
                      <span
                        key={slot.id}
                        className="rounded-lg bg-white border border-slate-200 px-2 py-1 text-[11px] text-slate-700"
                      >
                        {slot.slot_label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {isStudent && (
                <div className="border-t border-slate-100 pt-3 flex justify-end">
                  <Button size="sm" onClick={() => openBooking(c)}>
                    <Calendar className="h-4 w-4" />
                    Request Consultation
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Student Appointments & Recommendations */}
      {isStudent && (
        <div className="space-y-3 pt-2">
          <h2 className="text-lg font-bold text-[#111827]">My Counselling Requests & Sessions</h2>
          {appointments.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No appointment requests yet"
              description="Choose a counsellor above when you want human feedback on your degree choices or roadmap."
            />
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <Card key={appt.id} padding="p-5" className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={STATUS_TONE[appt.status]}>
                          {appt.status.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          {appt.consultation_type}
                        </span>
                        {appt.approved_summary?.student_approved && (
                          <Badge tone="violet">Approved AI Summary Shared</Badge>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-[#111827]">
                        {appt.counsellor_name}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {appt.slot_date} • {appt.slot_time}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {["pending", "accepted"].includes(appt.status) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => cancelAppointment(appt.id)}
                        >
                          Cancel Request
                        </Button>
                      )}
                      {appt.status === "completed" && !appt.student_feedback_rating && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setFeedbackAppt(appt)}
                        >
                          <Star className="h-3.5 w-3.5" />
                          Leave Feedback
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="rounded-xl bg-[#F8FAFC] p-3 text-xs text-slate-700">
                    <strong>Your concern:</strong> {appt.student_concern}
                  </p>

                  {appt.recommendations.length > 0 && (
                    <div className="rounded-xl border border-[#E9D5FF] bg-[#F3E8FF]/40 p-4 space-y-2">
                      <p className="text-xs font-bold text-[#172554] flex items-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-[#7C3AED]" />
                        Counsellor Recommendations & Next Steps
                      </p>
                      {appt.recommendations.map((rec) => (
                        <div key={rec.id} className="text-xs text-slate-700 space-y-1.5">
                          <p>{rec.recommendations_text}</p>
                          {rec.next_steps.length > 0 && (
                            <ul className="list-disc pl-5 space-y-0.5">
                              {rec.next_steps.map((ns) => (
                                <li key={ns}>{ns}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {appt.student_feedback_rating && (
                    <p className="text-xs text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Feedback submitted: {appt.student_feedback_rating}/5
                      {appt.student_feedback_comment
                        ? ` — "${appt.student_feedback_comment}"`
                        : ""}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Multi-step Appointment Booking Modal */}
      <Modal
        open={Boolean(bookingCounsellor)}
        onClose={() => setBookingCounsellor(null)}
        title={`Request Session — ${bookingCounsellor?.display_name || ""}`}
        subtitle={
          step === "details"
            ? "Choose consultation type, preferred slot, and describe your questions."
            : "Review your details before sending your booking request."
        }
      >
        {bookingCounsellor && (
          <div className="space-y-4 text-sm">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            {step === "details" ? (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    Consultation Type
                  </label>
                  <Select
                    value={consultationType}
                    onChange={(e) => setConsultationType(e.target.value)}
                  >
                    {bookingCounsellor.consultation_formats.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#111827]">
                      Preferred Date
                    </label>
                    <Input
                      type="date"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#111827]">
                      Available Weekly Slot
                    </label>
                    <Select
                      value={selectedSlotId}
                      onChange={(e) => setSelectedSlotId(Number(e.target.value))}
                    >
                      {bookingCounsellor.availability.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.slot_label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    Describe Your Career or Degree Question
                  </label>
                  <Textarea
                    rows={3}
                    value={concern}
                    onChange={(e) => setConcern(e.target.value)}
                    placeholder="What specific decision or confusion would you like help with?"
                  />
                </div>

                {handoffData && (
                  <label className="flex items-start gap-2.5 rounded-xl border border-[#E9D5FF] bg-[#F3E8FF]/50 p-3 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachHandoff}
                      onChange={(e) => setAttachHandoff(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#7C3AED]"
                    />
                    <span>
                      Share my <strong>approved AI Mentor summary</strong> with this counsellor so
                      they can prepare before our session.
                    </span>
                  </label>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="ghost" onClick={() => setBookingCounsellor(null)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (concern.trim().length < 10) {
                        setError("Please describe your question in at least 10 characters.");
                        return;
                      }
                      setError("");
                      setStep("review");
                    }}
                  >
                    Review Request
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2 text-xs">
                  <p>
                    <strong>Counsellor:</strong> {bookingCounsellor.display_name}
                  </p>
                  <p>
                    <strong>Format:</strong> {consultationType}
                  </p>
                  <p>
                    <strong>Date & Slot:</strong> {slotDate} •{" "}
                    {bookingCounsellor.availability.find((s) => s.id === Number(selectedSlotId))
                      ?.slot_label || "Flexible"}
                  </p>
                  <p>
                    <strong>Concern:</strong> {concern}
                  </p>
                  <p>
                    <strong>AI Summary Shared:</strong>{" "}
                    {attachHandoff && handoffData ? "Yes (Student Approved)" : "No"}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  Note: Submitting creates a <strong>Pending</strong> request. It is confirmed only
                  after the counsellor accepts.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setStep("details")}>
                    Back to Edit
                  </Button>
                  <Button onClick={submitBooking} loading={submitting}>
                    Submit Booking Request
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Post-Session Feedback Modal */}
      <Modal
        open={Boolean(feedbackAppt)}
        onClose={() => setFeedbackAppt(null)}
        title="Session Feedback"
        subtitle={`Share how your consultation with ${feedbackAppt?.counsellor_name || ""} went.`}
      >
        <form onSubmit={submitFeedback} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111827]">Rating (1–5)</label>
            <Select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              <option value={5}>5 — Very helpful and clear</option>
              <option value={4}>4 — Helpful</option>
              <option value={3}>3 — Somewhat helpful</option>
              <option value={2}>2 — Needs improvement</option>
              <option value={1}>1 — Not helpful</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111827]">
              Comments (Optional)
            </label>
            <Textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What was most useful or what could be improved?"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setFeedbackAppt(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit Feedback</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
