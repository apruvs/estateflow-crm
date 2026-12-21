import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-manrope)", "sans-serif"]
      },
      colors: {
        ink: "#16211d",
        muted: "#77827c",
        line: "#e8ece9",
        canvas: "#f6f8f6",
        forest: "#157a5b",
        mint: "#eaf5ef"
      },
      boxShadow: {
        card: "0 1px 3px rgba(22, 33, 29, 0.04), 0 8px 24px rgba(22, 33, 29, 0.025)"
      }
    }
  },
  plugins: []
};

export default config;
