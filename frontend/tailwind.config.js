/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Design tokens — see DESIGN.md
        paper: { DEFAULT: '#FBFBFD', dark: '#000000' },
        ink: { DEFAULT: '#1D1D1F', dark: '#F5F5F7' },
        graphite: { DEFAULT: '#6E6E73', dark: '#A1A1A6' },
        hairline: { DEFAULT: '#D2D2D7', dark: '#2C2C2E' },
        surface: { DEFAULT: '#F2F2F5', dark: '#1C1C1E' },
        // The four tracks: app work (Swift orange), research (indigo), web development (green),
        // other software such as desktop and command-line programs (teal)
        app: { DEFAULT: '#C93D1D', dark: '#FF6A45' },
        research: { DEFAULT: '#4646D8', dark: '#8A8CFF' },
        web: { DEFAULT: '#17804F', dark: '#4ADE9A' },
        software: { DEFAULT: '#0E7490', dark: '#5CC8E0' },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"',
          'Inter', '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
      },
      letterSpacing: {
        display: '-0.035em',
        heading: '-0.02em',
      },
      maxWidth: {
        page: '72rem',
        prose: '38rem',
      },
    },
  },
  plugins: [],
};
