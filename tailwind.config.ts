import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F7F2E7",
        paper: "#FBF7EF",
        ink: "#1E1B18",
        muted: "#5B544B",
        line: "#DCD1BF",
        wine: "#6C2B35",
        gold: "#B08A54",
        blush: "#E9D8CC",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      fontSize: {
        // Fluid, clamp-based: scales continuously with viewport instead of
        // jumping at breakpoints. Gives every window size a balanced feel.
        "fluid-hero": ["clamp(2.75rem, 7.5vw, 5.6rem)", { lineHeight: "0.95", letterSpacing: "-0.025em" }],
        "fluid-h2": ["clamp(2.1rem, 4.6vw, 3.75rem)", { lineHeight: "1.02" }],
        "fluid-display": ["clamp(3.2rem, 9vw, 7rem)", { lineHeight: "0.92" }],
        // One small-label size for the whole site. Previously every component
        // picked its own value between 9px and 11.5px, which read as inconsistent.
        micro: ["0.7rem", { lineHeight: "1.35", letterSpacing: "0.18em" }],
        xs: ["0.8rem", { lineHeight: "1.6" }],
      },
      letterSpacing: {
        caps: "0.18em",
      },
      boxShadow: {
        soft: "0 24px 70px -30px rgba(30, 27, 24, 0.45)",
        card: "0 1px 0 rgba(30,27,24,0.06), 0 18px 50px -28px rgba(30,27,24,0.45)",
        lift: "0 2px 0 rgba(30,27,24,0.05), 0 26px 60px -30px rgba(30,27,24,0.5)",
      },
      transitionTimingFunction: {
        // Jitter-style overshoot: the 1.42 y-value gives a subtle bounce / "breathing" settle
        overshoot: "cubic-bezier(0.33, 1.42, 0.05, 0.96)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(22px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drift: {
          "0%,100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(2deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        maskRise: {
          "0%": { transform: "translateY(112%)" },
          "100%": { transform: "translateY(0)" },
        },
        floaty: {
          "0%,100%": { transform: "translateY(0) rotate(var(--r, 0deg))" },
          "50%": { transform: "translateY(-12px) rotate(calc(var(--r, 0deg) + 4deg))" },
        },
      },
      animation: {
        fadeUp: "fadeUp 700ms cubic-bezier(0.22,1,0.36,1) both",
        drift: "drift 9s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite",
        maskRise: "maskRise 900ms cubic-bezier(0.33,1.42,0.05,0.96) both",
        floaty: "floaty 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
