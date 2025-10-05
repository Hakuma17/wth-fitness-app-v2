import type { Config } from 'tailwindcss'

export default {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './domain/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-kanit)'],
      },
      colors: {
        primary: {
          DEFAULT: '#FF8A65',
          50: '#FFF3F0',
          100: '#FFE3DA',
          200: '#FFC6B5',
          300: '#FFA991',
          400: '#FF8A65',
          500: '#F26A3F',
          600: '#D9532A',
          700: '#B43F1F',
          800: '#8D3119',
          900: '#6F2816',
        },
        neutral: {
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#52525B',
          700: '#3F3F46',
          800: '#27272A',
          900: '#18181B',
        },
        success: {
          DEFAULT: '#22C55E',
        },
        warn: {
          DEFAULT: '#F59E0B',
        },
        error: {
          DEFAULT: '#EF4444',
        },
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          md: '2rem',
        },
      },
    },
  },
  plugins: [],
} satisfies Config

