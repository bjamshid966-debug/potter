import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        kiln: "#14110F",
        clay: "#1D1815",
        kiln2: "#2A231E",
        edge: "#3B322B",
        bone: "#EDE6DA",
        dust: "#A89D8E",
        celadon: "#9DBFA8",
        ember: "#D9773A",
      },
      fontFamily: {
        display: ["Forum", "Georgia", "serif"],
        body: ["Manrope", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
