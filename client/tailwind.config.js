/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          secondary: '#3B82F6',
          light: '#EFF6FF',
          surface: '#F6F9FE',
          mist: '#EDF4FF',
        },
        nsc: {
          border: '#E2E8F0',
          line: '#EEF2F7',
          text: '#172554',
          heading: '#0F1E46',
          muted: '#64748B',
          success: '#16A34A',
          warning: '#F59E0B',
          error: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(23, 37, 84, 0.045), 0 1px 3px rgba(23, 37, 84, 0.03)',
        elevated: '0 12px 32px -12px rgba(37, 99, 235, 0.16), 0 2px 6px rgba(23, 37, 84, 0.04)',
        soft: '0 8px 20px -6px rgba(37, 99, 235, 0.35)',
        pill: '0 1px 4px rgba(23, 37, 84, 0.08)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.35rem',
      },
    },
  },
  plugins: [],
};
