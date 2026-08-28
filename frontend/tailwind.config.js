/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce6ff',
          500: '#3b5bdb',
          600: '#2f4bc7',
          700: '#243aa0',
        },
      },
    },
  },
  plugins: [],
};