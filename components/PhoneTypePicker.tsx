"use client";

type PhoneType = "mobile" | "landline" | "voip";

type Props = {
  onPick: (type: PhoneType) => void;
};

const OPTIONS: {
  type: PhoneType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    type: "mobile",
    title: "Mobile carrier",
    subtitle: "AT&T, Verizon, T-Mobile, Cricket, etc.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <rect
          x="6"
          y="2"
          width="12"
          height="20"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="12" cy="18" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    type: "landline",
    title: "Landline",
    subtitle: "Traditional phone from a local phone company",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 4h14v12H5z M5 20h14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M9 8h6 M9 12h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    type: "voip",
    title: "VoIP provider",
    subtitle: "RingCentral, Vonage, Google Voice, Dialpad, etc.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path
          d="M3 12a9 9 0 0 1 18 0 M3 12v4a1 1 0 0 0 1 1h2v-6H4a1 1 0 0 0-1 1Zm18 0v4a1 1 0 0 1-1 1h-2v-6h2a1 1 0 0 1 1 1Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function PhoneTypePicker({ onPick }: Props) {
  return (
    <div className="px-5 py-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">What kind of business phone do you have?</h1>
      <p className="text-sm text-brand-mute mb-6">
        This helps us show you the exact steps for your setup.
      </p>

      <div className="space-y-3">
        {OPTIONS.map((opt) => (
          <button
            key={opt.type}
            onClick={() => onPick(opt.type)}
            className="card-tappable flex items-center gap-4 group"
          >
            <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-brand-navy/5 text-brand-navy flex items-center justify-center group-hover:bg-brand-navy group-hover:text-white transition-colors">
              {opt.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-brand-ink text-base">{opt.title}</div>
              <div className="text-xs text-brand-mute mt-0.5">{opt.subtitle}</div>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-brand-mute flex-shrink-0">
              <path
                d="m9 18 6-6-6-6"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
