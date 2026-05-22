/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cube: {
          white: '#FFFFFF',
          yellow: '#FFD500',
          red: '#FF0000',
          orange: '#FF8C00',
          blue: '#0000FF',
          green: '#00FF00',
        }
      }
    },
  },
  plugins: [],
}
