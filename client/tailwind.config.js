/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4338CA",   // indigo - trust/finance feel
        gain: "#16A34A",      // green for positive GMP/gains
        loss: "#DC2626",      // red for negative
        mainboard: "#EA580C", // amber/orange badge
      },
    },
  },
  plugins: [],
};
