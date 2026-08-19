import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FFFDF9",
          100: "#FBF3E4",
          200: "#F7EAD2",
        },
        ink: {
          900: "#1C1B29",
          700: "#39374A",
          500: "#6E6C7E",
          300: "#A7A5B5",
        },
        gold: {
          400: "#FFC94A",
          500: "#F6A623",
          600: "#E8940F",
        },
        magenta: {
          400: "#FF4FA3",
          500: "#E63A8F",
        },
        violet: {
          500: "#7B4FE0",
          600: "#5E2FD1",
        },
        mint: {
          500: "#17C989",
        },
        coral: {
          500: "#F65C5C",
        },
        dark: {
          bg: "#14131D",
          surface: "#1E1D2A",
          surfaceAlt: "#282738",
          border: "#38364A",
          textMuted: "#9C99B4",
          textFaint: "#726F8C",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      boxShadow: {
        soft: "0 8px 24px -8px rgba(28, 27, 41, 0.08)",
        card: "0 12px 32px -12px rgba(28, 27, 41, 0.14)",
        glow: "0 8px 24px -6px rgba(246, 166, 35, 0.45)",
      },
      backgroundImage: {
        "card-gradient": "linear-gradient(135deg, #FF4FA3 0%, #7B4FE0 100%)",
        "balance-gradient": "linear-gradient(120deg, #FFC94A 0%, #F6A623 100%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        pop: "pop 0.4s cubic-bezier(0.34,1.56,0.64,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
