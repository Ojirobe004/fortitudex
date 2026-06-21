/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./solutions.html",
    "./showcase.html",
    "./terminal.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FAF9F6',
          surface: '#F4F4F6',
          'orange-start': '#FF4D00',
          'orange-end': '#FF9100',
        },
      },
      fontFamily: {
        sans: ['"Geist Sans"', '"Inter Tight"', '"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
