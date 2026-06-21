import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          200: "#bcdbff",
          300: "#8ec4ff",
          400: "#59a3ff",
          500: "#3380fc",
          600: "#1d60f1",
          700: "#154bde",
          800: "#183eb4",
          900: "#19398d",
          950: "#142456",
        },
        accent: "#f59e0b",
      },
      fontFamily: {
        sans: ["system-ui", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease-out both",
        "fade-in": "fadeIn 0.8s ease-out both",
        float: "float 6s ease-in-out infinite",
        "title-rotate": "titleRotate 8s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        titleRotate: {
          "0%, 100%": { transform: "rotateY(-12deg)" },
          "50%": { transform: "rotateY(12deg)" },
        },
      },
      boxShadow: {
        card: "0 4px 24px -4px rgb(20 36 86 / 0.12)",
        "card-hover": "0 12px 40px -8px rgb(20 36 86 / 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
