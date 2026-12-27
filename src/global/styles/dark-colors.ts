import type { lightColors } from './light-colors'

type TPalette = { [Group in keyof typeof lightColors]: { [Role in keyof (typeof lightColors)[Group]]: string } }

export const darkColors = {
  comparison: { below: '#70baff', within: '#63dc99', above: '#ffa15e', untargeted: '#a0a59e' },
  header: {
    surface: '#1e201f',
    foreground: '#fbf9f1',
  },
  tab: {
    active: '#ff935f',
    inactive: '#abb0a9',
  },
  surface: {
    app: '#1e201f',
    autocomplete: '#292c29',
    menu: '#303331',
  },
  content: {
    primary: '#fbf9f1',
  },
  outline: {
    field: '#91968e',
    separator: '#484c47',
    row: '#484c47',
  },
  field: {
    required: '#ff9aa5',
    checked: '#ff935f',
    unchecked: '#abb0a9',
  },
  icon: {
    indicator: '#fbf9f1',
    affordance: '#abb0a9',
  },
  action: {
    ink: '#1b1b16',
    inverse: '#ffffff',
    primary: '#ff662c',
    destructive: '#a8323b',
    danger: '#ff9aa5',
    create: '#82dfa8',
    positive: '#226942',
    secondary: '#373936',
    disabled: '#303331',
    unavailable: '#abb0a9',
  },
  set: {
    active: '#f6ae58',
    complete: '#8994a7',
  },
  timer: {
    elapsed: '#ffad60',
    rest: '#71dc99',
  },
  effort: {
    nothing: '#a8b1c1',
    easy: '#b0df80',
    ok: '#66d6a0',
    hard: '#ffc078',
    failed: '#ff9aa5',
  },
} satisfies TPalette
