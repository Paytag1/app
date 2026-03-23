/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#3B82F6', light: '#EEF2FF', dark: '#1E40AF' },
        accent: { DEFAULT: '#0EA5E9' },
        success: { DEFAULT: '#10B981' },
        warning: { DEFAULT: '#F59E0B' },
        danger: { DEFAULT: '#EF4444' },
        surface: { DEFAULT: '#FFFFFF', muted: '#F8FAFC' },
      },
      fontFamily: {
        sans: ['Inter_400Regular'],
        medium: ['Inter_500Medium'],
        bold: ['Inter_700Bold'],
      },
    },
  },
  plugins: [],
}
