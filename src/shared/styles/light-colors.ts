export const lightColors = {
  comparison: { below: '#2366af', within: '#217445', above: '#b14407', untargeted: '#72766f' },
  header: {
    surface: '#fffefa',
    foreground: '#20221f',
  },
  tab: {
    active: '#b4390f',
    inactive: '#646862',
  },
  surface: {
    app: '#fffefa',
    autocomplete: '#ffffff',
    menu: '#f4f3ed',
  },
  content: {
    primary: '#20221f',
  },
  outline: {
    field: '#878a81',
    separator: '#dedfd7',
    row: '#dedfd7',
  },
  field: {
    required: '#b71e32',
    checked: '#b4390f',
    unchecked: '#646862',
  },
  icon: {
    indicator: '#20221f',
    affordance: '#646862',
  },
  action: {
    ink: '#1b1b16',
    inverse: '#ffffff',
    primary: '#ff662c',
    destructive: '#b4232a',
    danger: '#b4232a',
    create: '#16633f',
    positive: '#16633f',
    secondary: '#eeeee7',
    disabled: '#eeeee7',
    unavailable: '#646862',
  },
  set: {
    active: '#a7590a',
    complete: '#808080',
  },
  timer: {
    elapsed: '#c05911',
    rest: '#147a3e',
  },
  effort: {
    nothing: '#606775',
    easy: '#4b6e24',
    ok: '#008000',
    hard: '#9c4d08',
    failed: '#b4232a',
  },
} as const
