/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#DC2626',   // Deep Red
          orange: '#F97316', // Bright Orange
          bg: '#FFF7ED',    // Light Orange/Cream background
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Clean mobile font
      }
    },
  },
  plugins: [],
}