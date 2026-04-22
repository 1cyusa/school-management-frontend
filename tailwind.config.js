/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/pages/**/*.html",
    "./public/js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        // Black & White scale - Black dominant
        black: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111111',
          950: '#0a0a0a'
        },
        // Keep charcoal as alias for compatibility
        charcoal: {
          900: '#0f0f0f',
          800: '#1f1f1f',
          700: '#2d2d2d',
          600: '#525252',
          500: '#737373',
          400: '#a3a3a3',
          300: '#d4d4d4',
          200: '#e5e5e5',
          100: '#f5f5f5',
          50: '#fafafa'
        },
        slate: {
          900: '#0f172a',
          50: '#f8fafc'
        }
      }
    },
  },
  plugins: [],
}
