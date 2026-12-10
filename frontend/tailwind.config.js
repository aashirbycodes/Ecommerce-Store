/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lagoon: { DEFAULT: '#0E3B43', dark: '#0A2B31', soft: '#E3EEEE' },
        saffron: '#E8A317',
        brick: '#B4452F',
        paper: '#F2F4F3',
        line: '#D5DCDA',
        mute: '#5B6B6E',
        ink: '#1D2B2E',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-body)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
