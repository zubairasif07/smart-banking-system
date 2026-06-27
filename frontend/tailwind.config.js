export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        glass: '0 18px 50px rgba(15, 23, 42, 0.18)',
      },
      backgroundImage: {
        glow: 'radial-gradient(circle, rgba(96,165,250,0.24), transparent 55%)',
      },
    },
  },
  plugins: [],
}
