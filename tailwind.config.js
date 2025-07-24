/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
	],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      keyframes: {
        "pulse-glow": {
          '0%, 100%': {
            opacity: '0.7',
            transform: 'scale(1)',
            boxShadow: '0 0 0 0 rgba(139, 92, 246, 0.5)',
          },
          '50%': {
            opacity: '1',
            transform: 'scale(1.25)',
            boxShadow: '0 0 0 12px rgba(139, 92, 246, 0)',
          },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}