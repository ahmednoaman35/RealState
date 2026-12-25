import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // One warm neutral across the site; pages use both names
        gray: colors.stone,
        primary: {
          50: '#fffdf7',
          100: '#fff9e6',
          200: '#ffeeb8',
          300: '#ead9a8',
          400: '#dfc57a',
          500: '#c9a227',
          600: '#a88416',
          700: '#876912',
          800: '#6b5412',
          900: '#584514',
        },
        gold: {
          50: '#faf8f3',
          100: '#f5efd9',
          200: '#ead9a8',
          300: '#dfc57a',
          400: '#d4b04d',
          500: '#c9a227',
          600: '#a88416',
          700: '#876912',
          800: '#6b5412',
          900: '#584514',
        },
      },
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
