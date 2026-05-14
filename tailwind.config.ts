import type { Config } from "tailwindcss"
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        card: "#1a1a2e",
        accent: "#6366f1",
        "accent-secondary": "#a855f7",
        "text-primary": "#f1f5f9",
        "text-secondary": "#94a3b8",
        "border": "#1e293b",
      },
    },
  },
  plugins: [],
}
export default config
