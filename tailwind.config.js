/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'skc-purple': '#c5417b', // light magenta/purple from brand
        'skc-purple-dark': '#501548', // dark purple/burgundy from brand
        'skc-wine': '#6e123b', // Christmas burgundy wine
        'skc-wine-deep': '#4a0c2a', // deep wine
        'skc-gold': '#e8be5a', // festive soft gold
        'skc-gold-light': '#f7d774', // bright gold highlight
        'skc-rose-ice': '#f4a7c3', // crystal rose snow accent
        'skc-white': '#FFFFFF',
        'skc-copper': '#c26953', // copper/rose gold
        'skc-background': '#fdf2f7', // light pink/purple background
        'skc-card': '#fdf0ec', // warm soft cream/peach
        'skc-surface': '#fae5df', // slightly darker warm cream
      }
    },
  },
  plugins: [],
}
