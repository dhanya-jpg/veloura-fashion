/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Space Grotesk"', 'monospace']
      },
      colors: {
        obsidian: '#0D0D10',
        alabaster: '#FAF9F6',
        champagne: '#C8A96A',
        vermilion: '#E24E3B',
        slatecard: '#16161C'
      },
      boxShadow: {
        atelier: '0 24px 60px -15px rgba(13, 13, 16, 0.16)',
        gold: '0 16px 40px -12px rgba(200, 169, 106, 0.35)'
      }
    }
  },
  plugins: []
};
