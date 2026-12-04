/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Space Grotesk', 'sans-serif'] },
    colors: { ink: '#080d1b', panel: '#10182b', line: '#24304a', violet: '#8b5cf6', electric: '#4f8cff' },
    boxShadow: { glow: '0 0 45px rgba(99,102,241,.18)' }
  }},
  plugins: []
};
