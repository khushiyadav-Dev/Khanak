/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0a0f0d',
        panel: '#111916',
        panel2: '#16211c',
        amber: '#e8b04b',
        mint: '#58c2a0',
        coral: '#e2604a',
        sand: '#ece8df',
        dim: '#9aa7a0',
        mute: '#6b7a72',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
}
