/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#dce6ff',
          200: '#b9ccff',
          300: '#87a8ff',
          400: '#527aff',
          500: '#2d52f5',
          600: '#1a38e0',
          700: '#1529b5',
          800: '#172593',
          900: '#182474',
        }
      }
    }
  },
  plugins: [],
}
