const { lightColors } = require('./src/global/styles/light-colors.ts')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', '!./src/global/styles/light-colors.ts'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: lightColors,
    },
  },
}
