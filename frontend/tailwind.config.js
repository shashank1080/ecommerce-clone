/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        prime: {
          DEFAULT: '#ff6b35',
          dark: '#e55a2b',
          light: '#ff8a5c',
        },
        dark: {
          DEFAULT: '#1a1a2e',
          soft: '#16213e',
        },
        accent: '#0f3460',
        muted: '#6b7280',
      },
      screens: {
        xs: '475px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
}
