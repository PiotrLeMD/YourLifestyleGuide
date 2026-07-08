import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ll: {
          white: "#ffffff",
          gray: "#f5f5f5",
          navy: "#212c52",
          red: "#ff003b",
          "soft-blue": "#ebf1fe",
          muted: "#b4bbd0",
          "light-blue": "#d0efff",
          "gray-light": "#efefef",
          blue: "#4471f6",
          "blue-dark": "#0045ff",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(33 44 82 / 0.06), 0 1px 2px -1px rgb(33 44 82 / 0.06)",
        elevated: "0 4px 24px -4px rgb(33 44 82 / 0.1)",
      },
    },
  },
  plugins: [],
};
export default config;
