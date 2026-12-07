import { lightColors } from './styles/light-colors'

export const Feels = {
  LikeNothing: 'LikeNothing',
  Easy: 'Easy',
  Ok: 'Ok',
  Hard: 'Hard',
  Failed: 'Failed',
} as const

export type TFeel = (typeof Feels)[keyof typeof Feels]

export const FeelsReadable = new Map<TFeel, string>([
  [Feels.LikeNothing, 'enums.feels.likeNothing'],
  [Feels.Easy, 'enums.feels.easy'],
  [Feels.Ok, 'enums.feels.ok'],
  [Feels.Hard, 'enums.feels.hard'],
  [Feels.Failed, 'enums.feels.failed'],
])

export const FeelsColors = new Map<TFeel, string>([
  [Feels.LikeNothing, lightColors.effort.nothing],
  [Feels.Easy, lightColors.effort.easy],
  [Feels.Ok, lightColors.effort.ok],
  [Feels.Hard, lightColors.effort.hard],
  [Feels.Failed, lightColors.effort.failed],
])

export const Muscles = {
  Pecs: 'Pecs',
  FrontDelts: 'FrontDelts',
  SideDelts: 'SideDelts',
  RearDelts: 'RearDelts',
  Bis: 'Bis',
  Tris: 'Tris',
  Forearms: 'Forearms',
  Abs: 'Abs',
  Obliques: 'Obliques',
  UpperTraps: 'UpperTraps',
  LowerTraps: 'LowerTraps',
  Lats: 'Lats',
  Erectors: 'Erectors',
  Quads: 'Quads',
  Hams: 'Hams',
  Glutes: 'Glutes',
  Abductors: 'Abductors',
  Adductors: 'Adductors',
  Calves: 'Calves',
} as const

export type TMuscle = (typeof Muscles)[keyof typeof Muscles]

export const MusclesReadable = new Map<TMuscle, string>([
  [Muscles.Pecs, 'enums.muscles.pecs'],
  [Muscles.FrontDelts, 'enums.muscles.frontDelts'],
  [Muscles.SideDelts, 'enums.muscles.sideDelts'],
  [Muscles.RearDelts, 'enums.muscles.rearDelts'],
  [Muscles.Bis, 'enums.muscles.bis'],
  [Muscles.Tris, 'enums.muscles.tris'],
  [Muscles.Forearms, 'enums.muscles.forearms'],
  [Muscles.Abs, 'enums.muscles.abs'],
  [Muscles.Obliques, 'enums.muscles.obliques'],
  [Muscles.UpperTraps, 'enums.muscles.upperTraps'],
  [Muscles.LowerTraps, 'enums.muscles.lowerTraps'],
  [Muscles.Lats, 'enums.muscles.lats'],
  [Muscles.Erectors, 'enums.muscles.erectors'],
  [Muscles.Quads, 'enums.muscles.quads'],
  [Muscles.Hams, 'enums.muscles.hams'],
  [Muscles.Glutes, 'enums.muscles.glutes'],
  [Muscles.Abductors, 'enums.muscles.abductors'],
  [Muscles.Adductors, 'enums.muscles.adductors'],
  [Muscles.Calves, 'enums.muscles.calves'],
])

export const Sides = {
  Left: 'Left',
  Right: 'Right',
} as const

export type TSide = (typeof Sides)[keyof typeof Sides]

export const SidesReadable = new Map<TSide, string>([
  [Sides.Left, 'enums.sides.left'],
  [Sides.Right, 'enums.sides.right'],
])
