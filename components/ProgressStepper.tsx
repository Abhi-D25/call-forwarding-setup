"use client";

type Props = {
  current: number;
  total: number;
};

export function ProgressStepper({ current, total }: Props) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Step ${current} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => {
        const active = i < current;
        const isCurrent = i === current - 1;
        return (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              isCurrent
                ? "w-8 bg-brand-blue"
                : active
                ? "w-4 bg-brand-navy"
                : "w-4 bg-brand-line"
            }`}
          />
        );
      })}
    </div>
  );
}
