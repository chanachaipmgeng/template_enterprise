/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  darkMode: ['selector', '.e-dark-mode'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--primary)',
          600: 'var(--primary-hover)',
          700: 'var(--brand-0)',
        },
        royal: 'var(--brand-2)',
        teal: 'var(--teal)',
        violet: 'var(--violet)',
        coral: 'var(--coral)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        good: 'var(--good)',
        bad: 'var(--bad)',
      },
    },
  },
};
