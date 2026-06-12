import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B0F14",        // page background — deep blue-black
        panel: "#121821",      // card surface
        raise: "#1A2330",      // hovered / raised surface
        line: "#1E2733",       // borders
        mist: "#8A97A5",       // secondary text
        snow: "#E8EDF2",       // primary text
        mint: "#2EE6A8",       // positive / brand accent
        blood: "#FF5C5C",      // negative
        gold: "#FFB454",       // warning / neutral-edge
        sky: "#5CA8FF",        // info
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(46, 230, 168, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
