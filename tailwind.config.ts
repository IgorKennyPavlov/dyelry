/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#1c357f",
        accent: "#2196F3",
        feels: {
          nothing: "gray",
          easy: "lightgreen",
          ok: "green",
          hard: "orange",
          failed: "red",
        },
      },
    },
  },
};
