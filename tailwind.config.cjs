/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        reRed: '#DA291C',
        reBrass: '#C9A45C',
      },
      borderRadius: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
