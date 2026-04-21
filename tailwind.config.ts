import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#1e3a8a",
          navyDark: "#152a61",
          blue: "#2563eb",
          sky: "#3b82f6",
          ink: "#0f172a",
          paper: "#f8fafc",
          mute: "#64748b",
          line: "#e2e8f0",
          green: "#059669",
          greenSoft: "#d1fae5",
          amber: "#b45309",
          amberSoft: "#fef3c7",
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04), 0 4px 12px rgba(15,23,42,0.06)",
        cta: "0 8px 24px rgba(37,99,235,0.28)",
      },
      keyframes: {
        "press": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.97)" },
          "100%": { transform: "scale(1)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        press: "press 180ms ease-out",
        "fade-up": "fade-up 260ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
