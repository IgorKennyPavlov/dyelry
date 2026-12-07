import type { lightColors } from './light-colors'

type TPalette = { [Group in keyof typeof lightColors]: { [Role in keyof (typeof lightColors)[Group]]: string } }

export const darkColors = {
  header: {
    surface: '#1c2c4f',
    foreground: '#f5f7ff',
  },
  tab: {
    active: '#84c5ff',
    inactive: '#adb9cc',
  },
  surface: {
    app: '#121722',
    autocomplete: '#1c2432',
    menu: '#232c3c',
  },
  content: {
    primary: '#edf1f7',
  },
  outline: {
    field: '#9aa9bf',
    separator: '#65748a',
    row: '#79879b',
  },
  field: {
    required: '#ff9aa5',
    checked: '#817bf0',
    unchecked: '#a8b7cc',
  },
  icon: {
    indicator: '#b8c6db',
    affordance: '#b8c6db',
  },
  action: {
    primary: '#2672b5',
    destructive: '#b9464e',
    positive: '#277b4c',
    secondary: '#a65e16',
    disabled: '#30394a',
    unavailable: '#a9b5c8',
  },
  set: {
    active: '#f6ae58',
    complete: '#8994a7',
  },
  timer: {
    elapsed: '#ffad60',
    rest: '#71dc99',
    stop: '#a65e16',
  },
  effort: {
    nothing: '#a8b1c1',
    easy: '#b0df80',
    ok: '#66d6a0',
    hard: '#ffc078',
    failed: '#ff9aa5',
  },
} satisfies TPalette
