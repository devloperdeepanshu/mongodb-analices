/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,html}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        atlas: {
          green: '#00ED64',
          forest: '#00684A',
          leaf: '#13AA52',
          evergreen: '#023430',
          midnight: '#001E2B',
          slate: '#112733',
          cardDark: '#0C222D',
          borderDark: '#1E3A48',
          canvasLight: '#F9FBFA',
          borderLight: '#E3ECE8',
          mutedLight: '#5C6C75',
          mutedDark: '#889397',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"Fira Code"',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        atlas: '0 1px 3px 0 rgba(0, 30, 43, 0.08), 0 1px 2px -1px rgba(0, 30, 43, 0.04)',
        atlasDark: '0 4px 20px -2px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
