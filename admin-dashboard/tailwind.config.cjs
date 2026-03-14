/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['"Poppins"', ...defaultTheme.fontFamily.sans],
        'heading': ['"Inter"', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        'brand-dark': '#C2410C',
        'brand-main': '#F97316',
        'brand-light': '#FB923C',
        'brand-lightest': '#FFEDD5',

        // New template colors
        'template-primary': '#005a9c',
        'template-secondary': '#343a40',
        'template-accent': '#ffc107',
        'template-dark': '#212529',
        'template-light': '#f8f9fa',

        // Section theme colors (light variants)
        'yellow-light': '#FEF9C3',
        'yellow-dark': '#854D0E',
        'blue-light': '#DBEAFE',
        'blue-dark': '#1E40AF',
        'green-light': '#DCFCE7',
        'green-dark': '#166534',
        'red-light': '#FEE2E2',
        'red-dark': '#991B1B',
      },
    },
  },
  plugins: [],
};