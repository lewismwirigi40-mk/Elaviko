import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: "#0A5C36",
          50: "#E8F5EE",
          100: "#C6E6D4",
          200: "#8ECDA9",
          300: "#56B47E",
          400: "#2D945B",
          500: "#0A5C36",
          600: "#084B2C",
          700: "#063A22",
          800: "#042818",
          900: "#02160D",
        },
        gold: {
          DEFAULT: "#D4AF37",
          50: "#FBF6E4",
          100: "#F5E9BF",
          200: "#EBD37F",
          300: "#E0BD4E",
          400: "#D4AF37",
          500: "#B89424",
          600: "#91731B",
          700: "#6B5413",
          800: "#45360B",
          900: "#221B05",
        },
        ink: {
          DEFAULT: "#0B130E",
          50: "#F8FAF9",
          100: "#E6ECE8",
          200: "#C5D2CA",
          300: "#9DB0A4",
          400: "#6E8476",
          500: "#445A4C",
          600: "#2A3B30",
          700: "#1B2920",
          800: "#121C15",
          900: "#0B130E",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(11, 19, 14, 0.08)",
        glow: "0 0 0 1px rgba(212, 175, 55, 0.25), 0 8px 24px rgba(10, 92, 54, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
