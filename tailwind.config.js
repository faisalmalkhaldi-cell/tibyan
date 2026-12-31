/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eef6f1', 100: '#d6eadf', 200: '#aed4c0', 500: '#2f7a5a', 600: '#1f5f45', 700: '#154b37', 800: '#0f3b2c', 900: '#0a2a1f' },
        gold: { 100: '#f6ecd2', 300: '#dcc48a', 400: '#cdb06a', 500: '#b8975a', 600: '#9a7c43' },
        paper: { DEFAULT: '#fbf4e2', dark: '#f3e8cb' },
      },
      fontFamily: {
        quran: ['"Amiri Quran"', 'Amiri', 'serif'],
        ui: ['Cairo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
