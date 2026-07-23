/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'gravity-gold': {
          DEFAULT: '#E8C547',
          50: '#FDF8E8',
          100: '#FAF0CC',
          200: '#F5E199',
          300: '#F0D266',
          400: '#ECC947',
          500: '#E8C547',
          600: '#D4AD2E',
          700: '#A18423',
          800: '#6E5B18',
          900: '#3B310D',
        },
        'nebula-purple': {
          DEFAULT: '#7B61FF',
          50: '#F0EDFF',
          100: '#E0DBFF',
          200: '#C1B7FF',
          300: '#A293FF',
          400: '#8E7AFF',
          500: '#7B61FF',
          600: '#5A3AFF',
          700: '#3913FF',
          800: '#2400EB',
          900: '#1B00B3',
        },
        'dark': {
          bg: '#0A0A0F',
          surface: '#12121A',
          card: '#1A1A2E',
          border: '#2A2A3E',
          hover: '#252540',
        },
        'light': {
          bg: '#F8F8FC',
          surface: '#FFFFFF',
          card: '#F0F0F5',
          border: '#E0E0E8',
          hover: '#E8E8F0',
        },
      },
      fontFamily: {
        'display': ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        'body': ['"Inter"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'hero': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'hero-sm': ['2.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.6s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'shimmer': 'shimmer 2s infinite linear',
        'spin-slow': 'spin 20s linear infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'orbit': 'orbit 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(232, 197, 71, 0.2)' },
          '100%': { boxShadow: '0 0 40px rgba(232, 197, 71, 0.4)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(232, 197, 71, 0.1)' },
          '50%': { boxShadow: '0 0 40px rgba(232, 197, 71, 0.3)' },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionDuration: {
        '400': '400ms',
      },
      screens: {
        'xs': '475px',
      },
    },
  },
  plugins: [],
}
