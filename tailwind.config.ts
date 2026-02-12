import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        crash: {
          green: "#00ff88",
          red: "#ff4444",
          yellow: "#ffaa00",
          bg: "#0a0e17",
          card: "#111827",
          border: "#1f2937",
        },
      },
      animation: {
        pulse_fast: "pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
