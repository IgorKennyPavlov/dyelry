import type { lightColors as lightPalette } from './src/global/styles/light-colors'
import type { paletteVariableName as variableName } from './src/global/styles/palette-variables'

const { lightColors }: { lightColors: typeof lightPalette } = require('./src/global/styles/light-colors.ts')
const { paletteVariableName }: { paletteVariableName: typeof variableName } = require('./src/global/styles/palette-variables.ts')

const colors = Object.fromEntries(
  Object.entries(lightColors).map(([group, roles]) => [
    group,
    Object.fromEntries(Object.entries(roles).map(([role, color]) => [role, `var(${paletteVariableName(group, role)}, ${color})`])),
  ]),
)

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', '!./src/global/styles/*-colors.ts'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: { colors },
  },
}
