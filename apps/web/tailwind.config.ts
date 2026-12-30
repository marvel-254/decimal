import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7C3AED",
          dark: "#6D28D9",
          soft: "#EDE9FE",
        },
        ink: "#332F3A",
        charcoal: "#332F3A",
        muted: "#635F69",
        surface: "#F4F1FA",
        line: "#E7E1F1",
        paper: "#FFFFFF",
        accent: "#DB2777",
        sky: "#0EA5E9",
        success: "#10B981",
        warning: "#F59E0B",
        clay: {
          canvas: "#F4F1FA",
          foreground: "#332F3A",
          muted: "#635F69",
          accent: "#7C3AED",
          accentAlt: "#DB2777",
          sky: "#0EA5E9",
          success: "#10B981",
          warning: "#F59E0B",
        },
        pastel: {
          blue: "#E0F2FE",
          green: "#D1FAE5",
          red: "#FFE4E6",
          yellow: "#FEF3C7",
        },
        pastelText: {
          blue: "#0369A1",
          green: "#047857",
          red: "#BE123C",
          yellow: "#B45309",
        },
      },
      fontFamily: {
        sans: ["var(--font-family)", "DM Sans", "sans-serif"],
        serif: ["var(--font-family-serif)", "Nunito", "sans-serif"],
        mono: ["var(--font-family-mono)", "monospace"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.05rem" }],
        sm: ["0.875rem", { lineHeight: "1.45rem" }],
        base: ["1rem", { lineHeight: "1.65rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.85rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["2rem", { lineHeight: "2.4rem" }],
        "4xl": ["2.5rem", { lineHeight: "2.85rem" }],
        "5xl": ["3.25rem", { lineHeight: "3.5rem" }],
        "6xl": ["4rem", { lineHeight: "4.15rem" }],
        "7xl": ["4.75rem", { lineHeight: "4.85rem" }],
        "8xl": ["5.75rem", { lineHeight: "5.8rem" }],
      },
      borderRadius: {
        sm: "16px",
        DEFAULT: "20px",
        md: "20px",
        lg: "24px",
        xl: "32px",
        "2xl": "32px",
        "3xl": "40px",
      },
      boxShadow: {
        "clay-card":
          "16px 16px 32px rgba(160, 150, 180, 0.28), -10px -10px 24px rgba(255, 255, 255, 0.9), inset 4px 4px 8px rgba(139, 92, 246, 0.04), inset -4px -4px 8px rgba(255, 255, 255, 0.95)",
        "clay-card-hover":
          "24px 24px 48px rgba(139, 92, 246, 0.22), -12px -12px 28px rgba(255, 255, 255, 0.95), inset 4px 4px 8px rgba(139, 92, 246, 0.05), inset -4px -4px 8px rgba(255, 255, 255, 1)",
        "clay-button":
          "12px 12px 24px rgba(139, 92, 246, 0.3), -8px -8px 16px rgba(255, 255, 255, 0.45), inset 4px 4px 8px rgba(255, 255, 255, 0.4), inset -4px -4px 8px rgba(0, 0, 0, 0.1)",
        "clay-button-hover":
          "16px 16px 32px rgba(139, 92, 246, 0.4), -10px -10px 20px rgba(255, 255, 255, 0.5), inset 4px 4px 8px rgba(255, 255, 255, 0.5), inset -4px -4px 8px rgba(0, 0, 0, 0.1)",
        "clay-pressed":
          "inset 10px 10px 20px #d9d4e3, inset -10px -10px 20px #ffffff",
        "clay-pressed-sm":
          "inset 5px 5px 12px rgba(160, 150, 180, 0.35), inset -5px -5px 12px #ffffff",
        "clay-soft":
          "8px 8px 18px rgba(160, 150, 180, 0.22), -6px -6px 14px rgba(255, 255, 255, 0.9), inset 2px 2px 6px rgba(139, 92, 246, 0.03), inset -2px -2px 6px rgba(255, 255, 255, 0.9)",
        "clay-deep":
          "30px 30px 60px #cdc6d9, -30px -30px 60px #ffffff, inset 10px 10px 20px rgba(139, 92, 246, 0.05), inset -10px -10px 20px rgba(255, 255, 255, 0.8)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "clay-float": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(2deg)" },
        },
        "clay-float-delayed": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-15px) rotate(-2deg)" },
        },
        "clay-float-slow": {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-30px) rotate(5deg)" },
        },
        "clay-breathe": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.02)" },
        },
      },
      animation: {
        "fade-up": "fade-up 600ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fade-in 600ms ease-out both",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
        "clay-float": "clay-float 8s ease-in-out infinite",
        "clay-float-delayed": "clay-float-delayed 10s ease-in-out infinite",
        "clay-float-slow": "clay-float-slow 12s ease-in-out infinite",
        "clay-breathe": "clay-breathe 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
