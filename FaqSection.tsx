"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Is MANZIVO only for FSc or ICS students?",
    a: "MANZIVO is built primarily for Pakistani Intermediate students (FSc Pre-Engineering, FSc Pre-Medical, ICS, ICom, FA, and A-Levels) aged 16–19, helping you explore technology, business, design, engineering, healthcare, and creative pathways.",
  },
  {
    q: "Is the Career Assessment a clinical psychological test?",
    a: "No. MANZIVO's assessment is a structured self-reflection and exploration tool designed to organize your favorite subjects, working styles, and curiosity areas. It suggests multiple possibilities rather than assigning a single fixed label.",
  },
  {
    q: "How does AI Career Mentor work alongside human counsellors?",
    a: "The AI Career Mentor helps you explore professions, degrees, and skills anytime, and clearly states it is an AI tool—not a human professional. Whenever you want real human advice, you can review and approve an AI-prepared summary and book a session with a human counsellor.",
  },
  {
    q: "Are university admission criteria and scholarships guaranteed or live-scraped?",
    a: "No. Degree requirements, entry test dates, and opportunity listings include clear verification tags and official portal links. Always confirm final deadlines and eligibility directly on the university or organization's official website.",
  },
  {
    q: "How does MANZIVO protect younger students' privacy?",
    a: "Students aged 16–17 confirm parent or guardian consent at signup. Counsellors only see AI summaries that you explicitly review and approve, and private counsellor notes are kept separate from student-visible recommendations.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
              aria-expanded={isOpen}
            >
              <span className="text-sm sm:text-base font-semibold text-[#111827]">
                {item.q}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                  isOpen ? "rotate-180 text-[#7C3AED]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
