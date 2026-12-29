import type { lightColors as lightPalette } from './src/shared/styles/light-colors'
import type { paletteVariableName as variableName } from './src/shared/styles/palette-variables'

const { lightColors }: { lightColors: typeof lightPalette } = require('./src/shared/styles/light-colors.ts')
const { paletteVariableName }: { paletteVariableName: typeof variableName } = require('./src/shared/styles/palette-variables.ts')

const colors = Object.fromEntries(
  Object.entries(lightColors).map(([group, roles]) => [
    group,
    Object.fromEntries(Object.entries(roles).map(([role, color]) => [role, `var(${paletteVariableName(group, role)}, ${color})`])),
  ]),
)

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', '!./src/shared/styles/*-colors.ts'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: { colors },
  },
}
