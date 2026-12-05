"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, FieldLabel, Input, Select, Textarea } from "@/components/ui/primitives";
import { CheckCircle2 } from "lucide-react";

const SUBJECT_PRESETS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Computer Science",
  "Biology",
  "Accounting",
  "Economics",
  "Statistics",
  "English",
  "Fine Arts / Design",
];

const INTEREST_PRESETS = [
  "Technology & Software",
  "Data & Problem Solving",
  "UI/UX & Visual Design",
  "Business & Entrepreneurship",
  "Digital Marketing",
  "Healthcare & Biotech",
  "Hardware & Engineering",
  "Finance & Accounting",
];

interface ProfileFormProps {
  initialName: string;
  initialProfile: {
    education_level: string;
    current_subjects: string[];
    favorite_subjects: string[];
    interests: string[];
    skills: string[];
    career_goals: string;
    preferred_location: string;
    budget_preference: string;
  };
  isOnboarding?: boolean;
}

export function ProfileForm({
  initialName,
  initialProfile,
  isOnboarding = false,
}: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialName);
  const [educationLevel, setEducationLevel] = useState(
    initialProfile.education_level || "Intermediate (FSc / ICS / ICom / FA)"
  );
  const [currentSubjects, setCurrentSubjects] = useState<string[]>(
    initialProfile.current_subjects
  );
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(
    initialProfile.favorite_subjects
  );
  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
  const [skillsText, setSkillsText] = useState(initialProfile.skills.join(", "));
  const [careerGoals, setCareerGoals] = useState(initialProfile.career_goals);
  const [preferredLocation, setPreferredLocation] = useState(
    initialProfile.preferred_location
  );
  const [budgetPreference, setBudgetPreference] = useState(
    initialProfile.budget_preference
  );
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [error, setError] = useState("");

  function toggleItem(list: string[], setList: (v: string[]) => void, item: string) {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedBanner("");
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          education_level: educationLevel,
          current_subjects: currentSubjects,
          favorite_subjects: favoriteSubjects,
          interests,
          skills,
          career_goals: careerGoals,
          preferred_location: preferredLocation,
          budget_preference: budgetPreference,
          onboarding_completed: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save profile.");
        setSaving(false);
        return;
      }

      if (isOnboarding) {
        router.push("/assessment");
        router.refresh();
      } else {
        setSavedBanner("Profile updated successfully.");
        setSaving(false);
        router.refresh();
      }
    } catch {
      setError("Network error saving profile.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {savedBanner}
        </div>
      )}

      <Card className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel label="Full Name" required />
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel label="Current Education Level" required />
            <Select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
            >
              <option value="Intermediate (FSc Pre-Engineering)">Intermediate (FSc Pre-Engineering)</option>
              <option value="Intermediate (FSc Pre-Medical)">Intermediate (FSc Pre-Medical)</option>
              <option value="Intermediate (ICS)">Intermediate (ICS)</option>
              <option value="Intermediate (ICom / Commerce)">Intermediate (ICom / Commerce)</option>
              <option value="Intermediate (FA / Humanities)">Intermediate (FA / Humanities)</option>
              <option value="A-Levels">A-Levels</option>
              <option value="Matric / O-Levels">Matric / O-Levels</option>
              <option value="Gap Year / Exploring Degrees">Gap Year / Exploring Degrees</option>
            </Select>
          </div>
        </div>

        <div>
          <FieldLabel label="Current Academic Subjects" hint="Select all that apply" />
          <div className="flex flex-wrap gap-2">
            {SUBJECT_PRESETS.map((sub) => {
              const active = currentSubjects.includes(sub);
              return (
                <button
                  type="button"
                  key={sub}
                  onClick={() => toggleItem(currentSubjects, setCurrentSubjects, sub)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#7C3AED] bg-[#F3E8FF] text-[#6D28D9]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel label="Favorite Subjects" hint="Which ones do you genuinely enjoy?" />
          <div className="flex flex-wrap gap-2">
            {SUBJECT_PRESETS.map((sub) => {
              const active = favoriteSubjects.includes(sub);
              return (
                <button
                  type="button"
                  key={sub}
                  onClick={() => toggleItem(favoriteSubjects, setFavoriteSubjects, sub)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#172554] bg-[#172554] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel label="Areas of Interest" hint="Pick 2 or more" />
          <div className="flex flex-wrap gap-2">
            {INTEREST_PRESETS.map((item) => {
              const active = interests.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleItem(interests, setInterests, item)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#7C3AED] bg-[#F3E8FF] text-[#6D28D9]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel
            label="Current Skills"
            hint="Comma-separated (e.g., MS Excel, Public Speaking, Basic Python)"
          />
          <Input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="e.g., Communication, MS Excel, Basic HTML"
          />
        </div>

        <div>
          <FieldLabel
            label="Career Questions or Goals"
            hint="Optional — helps personalize AI Mentor & recommendations"
          />
          <Textarea
            rows={3}
            value={careerGoals}
            onChange={(e) => setCareerGoals(e.target.value)}
            placeholder="e.g., I'm confused between BS Software Engineering and BBA, and want to know what skills I can try first."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel label="Preferred Study Location" hint="Optional" />
            <Input
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="e.g., Lahore, Islamabad, Karachi, or Remote"
            />
          </div>
          <div>
            <FieldLabel
              label="Fee / Budget Preference"
              hint="Optional — share only if helpful"
            />
            <Input
              value={budgetPreference}
              onChange={(e) => setBudgetPreference(e.target.value)}
              placeholder="e.g., Public university or scholarship needed"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
          {isOnboarding && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/dashboard")}
            >
              Skip for now
            </Button>
          )}
          <Button type="submit" loading={saving}>
            {isOnboarding ? "Save & Take Career Assessment" : "Save Profile Changes"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
