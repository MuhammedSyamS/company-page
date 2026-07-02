/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgMidnight: '#0A0A0C',
        bgCharcoal: '#121215',
        accentBlue: '#3B82F6',
        accentOrange: '#F97316',
        accentGreen: '#10B981',
        accentPink: '#EC4899',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
