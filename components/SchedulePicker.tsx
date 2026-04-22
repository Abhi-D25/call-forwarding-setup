"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  onChange: (startIso: string | null) => void;
  disabled?: boolean;
};

// Build next N weekdays starting from tomorrow.
function buildDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1); // start tomorrow
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

// 9:00 AM through 4:30 PM in 30-min steps (local time).
const SLOT_MINUTES: number[] = (() => {
  const out: number[] = [];
  for (let h = 9; h < 17; h++) {
    out.push(h * 60);
    out.push(h * 60 + 30);
  }
  return out;
})();

function formatDayLabel(d: Date): { dow: string; date: string } {
  return {
    dow: d.toLocaleDateString(undefined, { weekday: "short" }),
    date: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  };
}

function formatSlotLabel(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function SchedulePicker({ onChange, disabled }: Props) {
  const days = useMemo(() => buildDays(14), []);
  const [dayIdx, setDayIdx] = useState<number | null>(null);
  const [slotMin, setSlotMin] = useState<number | null>(null);

  useEffect(() => {
    if (dayIdx === null || slotMin === null) {
      onChange(null);
      return;
    }
    const d = new Date(days[dayIdx]);
    d.setHours(Math.floor(slotMin / 60), slotMin % 60, 0, 0);
    onChange(d.toISOString());
  }, [dayIdx, slotMin, days, onChange]);

  const tz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "";
    }
  }, []);

  return (
    <div>
      <div className="text-sm font-semibold text-brand-ink mb-2">Pick a day</div>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1" role="radiogroup" aria-label="Day">
        {days.map((d, i) => {
          const { dow, date } = formatDayLabel(d);
          const active = i === dayIdx;
          return (
            <button
              key={d.toISOString()}
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => setDayIdx(i)}
              className={`flex-shrink-0 w-16 py-2 rounded-xl border-2 text-center transition-colors ${
                active
                  ? "bg-brand-navy text-white border-brand-navy"
                  : "bg-white text-brand-ink border-brand-line hover:border-brand-blue"
              } disabled:opacity-50`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                {dow}
              </div>
              <div className="text-sm font-bold leading-tight mt-0.5">{date}</div>
            </button>
          );
        })}
      </div>

      <div className="text-sm font-semibold text-brand-ink mt-5 mb-2">
        Pick a time{" "}
        {tz && <span className="text-xs font-normal text-brand-mute">({tz})</span>}
      </div>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Time">
        {SLOT_MINUTES.map((m) => {
          const active = m === slotMin;
          return (
            <button
              key={m}
              role="radio"
              aria-checked={active}
              disabled={disabled || dayIdx === null}
              onClick={() => setSlotMin(m)}
              className={`py-2.5 rounded-xl border-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-brand-navy text-white border-brand-navy"
                  : "bg-white text-brand-ink border-brand-line hover:border-brand-blue"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {formatSlotLabel(m)}
            </button>
          );
        })}
      </div>

      {dayIdx === null && (
        <p className="text-xs text-brand-mute mt-3 leading-relaxed">
          Pick a day first, then choose a time.
        </p>
      )}
    </div>
  );
}
