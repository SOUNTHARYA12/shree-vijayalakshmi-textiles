/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        maroon: {
          50:  '#fdf2f4',
          100: '#fbe8ec',
          200: '#f5c6cf',
          300: '#eda3b0',
          400: '#de6078',
          500: '#c93558',
          600: '#a82946',
          700: '#8b1f38',
          800: '#7B1C2E',
          900: '#5c1422',
          950: '#3b0c16',
        },
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#C9A84C',
          600: '#b8952d',
          700: '#9a7a22',
          800: '#7c6119',
          900: '#5f4a12',
        },
        cream: '#FAF6F0',
        ivory: '#FDF8F2',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        decorative: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gradient-maroon': 'linear-gradient(135deg, #7B1C2E 0%, #C93558 50%, #5c1422 100%)',
        'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #fde68a 50%, #b8952d 100%)',
        'gradient-luxury': 'linear-gradient(135deg, #7B1C2E 0%, #C9A84C 100%)',
      },
      animation: {
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      },
      boxShadow: {
        'luxury': '0 20px 60px rgba(123, 28, 46, 0.15)',
        'gold': '0 4px 20px rgba(201, 168, 76, 0.4)',
      }
    },
  },
  plugins: [],
}
