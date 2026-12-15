/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Rubik', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Ledger-paper palette. These replace Tailwind's default gray / blue / green /
      // red / yellow, so every existing class (text-gray-500, bg-blue-600 ...) picks
      // up the new look without editing each component.
      colors: {
        gray: {
          50: '#F4F7F5',
          100: '#E7EEE9', // page background (ledger green)
          200: '#D3DFD8', // rules and borders
          300: '#B9CBC0',
          400: '#8DA498',
          500: '#5E7869',
          600: '#475C50',
          700: '#35463C',
          800: '#26342D',
          900: '#1B2B25', // ink
        },
        blue: {
          // primary (pine)
          50: '#E4F1EA',
          100: '#C9E3D6',
          500: '#1B7F61',
          600: '#14684E',
          700: '#0F5540',
          800: '#0B4231',
        },
        green: {
          // money owed to you
          100: '#D2EBDD',
          600: '#14684E',
          700: '#0F5540',
          800: '#0B4231',
        },
        red: {
          // money you owe, disputes
          50: '#FBEDEA',
          100: '#F5D8D3',
          600: '#B23A2E',
          700: '#962E24',
          800: '#7A241C',
        },
        yellow: {
          // waiting on someone
          100: '#F8E6BE',
          500: '#C98A12',
          800: '#7A4A00',
        },
      },
    },
  },
  plugins: [],
}
