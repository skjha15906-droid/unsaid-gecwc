/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#07050c',
        void: '#0d0917',
        plum: '#161026',
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(168, 85, 247, 0.35)',
        'glow-pink': '0 0 40px -10px rgba(236, 72, 153, 0.35)',
      },
    },
  },
  plugins: [],
};
