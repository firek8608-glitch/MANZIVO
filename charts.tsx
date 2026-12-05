"use client";

import React from "react";

export function ProgressBar({
  value,
  label,
  sublabel,
  color = "bg-[#7C3AED]",
}: {
  value: number;
  label?: string;
  sublabel?: string;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="w-full">
      {(label || sublabel) && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-[#111827]">{label}</span>
          <span className="font-medium text-slate-500">{sublabel ?? `${clamped}%`}</span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressRing({
  value,
  size = 84,
  strokeWidth = 8,
  label,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-bold text-[#111827]">{clamped}%</span>
        </div>
      </div>
      {label && <span className="mt-1.5 text-xs font-medium text-slate-500">{label}</span>}
    </div>
  );
}

export function HorizontalBarChart({
  items,
}: {
  items: Array<{ label: string; value: number; hint?: string }>;
}) {
  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div key={item.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">{item.label}</span>
            <span className="text-slate-500">{item.hint ?? `${item.value}%`}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3E8FF]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#172554] to-[#7C3AED] transition-all duration-500"
              style={{ width: `${Math.max(4, Math.min(100, item.value))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
