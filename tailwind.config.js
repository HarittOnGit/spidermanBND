/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050505",
        midnight: "#07111F",
        accent: "#E50914",
        foreground: "#F5F5F5",
        muted: "#8A8A8A",
      },
      fontFamily: {
        display: ['"Bebas Neue"', "Impact", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"Space Mono"', "monospace"],
      },
      letterSpacing: {
        cinematic: "0.35em",
      },
    },
  },
  plugins: [],
}
