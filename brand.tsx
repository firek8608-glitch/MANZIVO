import React from "react";
import Link from "next/link";
import { Compass, Info } from "lucide-react";

export function ManzivoLogo({
  href = "/",
  dark = false,
}: {
  href?: string;
  dark?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#172554] to-[#7C3AED] text-white shadow-sm transition-transform group-hover:scale-105">
        <Compass className="h-5 w-5" />
      </div>
      <div className="leading-none">
        <span
          className={`block text-base font-bold tracking-tight ${
            dark ? "text-white" : "text-[#111827]"
          }`}
        >
          MANZIVO
        </span>
        <span
          className={`block text-[10px] font-medium tracking-wide ${
            dark ? "text-slate-300" : "text-slate-500"
          }`}
        >
          Your Manzil. Your Future.
        </span>
      </div>
    </Link>
  );
}

export function DisclaimerBanner({
  title,
  children,
  tone = "lavender",
}: {
  title?: string;
  children: React.ReactNode;
  tone?: "lavender" | "amber";
}) {
  const style =
    tone === "amber"
      ? "border-amber-200 bg-amber-50/80 text-amber-900"
      : "border-[#E9D5FF] bg-[#F3E8FF]/60 text-[#172554]";

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed ${style}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
