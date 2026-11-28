/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        oat: "#FBF6EF",
        hay: "#F4EADB",
        straw: "#E6D7C1",
        bark: "#2E2A26",
        walnut: "#4A3F36",
        pebble: "#7A6F65",
        honey: "#F7C65C",
        carrot: { DEFAULT: "#EE7F3B", dark: "#D4672A" },
        sage: "#5E8F6E",
        sky: "#9CCBE8",
      },
      fontFamily: {
        display: ["Fredoka", "system-ui", "sans-serif"],
        sans: ["Nunito", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(46,42,38,.05), 0 14px 30px -14px rgba(46,42,38,.2)",
        lift: "0 30px 60px -25px rgba(46,42,38,.38)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        wag: { "0%,100%": { transform: "rotate(-6deg)" }, "50%": { transform: "rotate(6deg)" } },
      },
      animation: {
        "fade-in": "fade-in .4s ease-out both",
        wag: "wag 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
