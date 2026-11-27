/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#070b12',
          panel: '#0d131f',
          card: '#131c2e',
          emerald: '#10b981',
          cyan: '#06b6d4',
          rose: '#f43f5e'
        }
      }
    },
  },
  plugins: [],
}
