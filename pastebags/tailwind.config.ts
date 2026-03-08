import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-primary)",
        foreground: "var(--text-primary)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        surface: "var(--bg-surface)",
        border: "var(--border)",
        muted: "var(--text-muted)",
        positive: "var(--positive)",
        negative: "var(--negative)",
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
        pill: "999px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backdropBlur: {
        navbar: "12px",
      },
    },
  },
  plugins: [],
};
export default config;
