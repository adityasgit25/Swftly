import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./types/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          background: "#0A0A0B",
          surface: "#111214",
          elevated: "#1A1B1F",
          border: "#23252B",
          text: "#FFFFFF",
          muted: "#B0B3B8",
          accent: "#7C5CFF",
          accentAlt: "#5B8CFF"
        }
      },
      boxShadow: {
        glow: "0 24px 80px rgba(124, 92, 255, 0.18)",
        brand: "0 8px 30px rgba(0, 0, 0, 0.25)"
      },
      fontFamily: {
        brand: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        display: [
          "\"Space Grotesk\"",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      }
    }
  },
  plugins: []
};

export default config;
