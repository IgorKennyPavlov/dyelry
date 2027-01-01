import { produce } from 'immer'
import { z } from 'zod'

import { titleSchema } from './format'
import { programTitles, missingSettings, type TProgram } from './program'
import { getDefaultTensionPercentage } from '../constants'
import { movementImpact, type IMovementRecords, type IMovementChange } from '../movement-impact'
import { compareSettings, configuration, movementNames } from '../movements'
import type { IExerciseDataProps } from '../types'

export const unused = (title: string, reserved: Set<string>) => {
  let i = 2
  while (reserved.has(title + ' (' + i + ')')) i++

  return title + ' (' + i + ')'
}

export const decisionSchema = z.object({ choice: z.enum(['mine', 'author', 'both', '']), name: z.string() })

export type TDecision = z.infer<typeof decisionSchema>

export const compareImport = (program: TProgram, records: IMovementRecords, others: TProgram[]) => {
  const reserved = new Set([
    ...movementNames([...records.sessions, ...records.templates, ...others.flatMap((p) => p.steps)], records.exerciseData),
    ...programTitles(program.steps),
  ])

  const missing = new Set(missingSettings(program.steps, records.exerciseData))
  const titles = new Set(others.map((p) => p.title))
  const title = titles.has(program.title) ? unused(program.title, titles) : program.title

  const rows = programTitles(program.steps).flatMap((name) => {
    const local = configuration(records.exerciseData, name)
    const incoming = Object.hasOwn(program.requirements, name) ? program.requirements[name] : undefined
    if (!incoming && !missing.has(name)) return []

    const trackingMode = incoming?.trackingMode ?? 'Reps'

    const author: IExerciseDataProps = {
      trackingMode,
      unilateral: incoming?.unilateral ?? false,
      ...(incoming?.bodyWeightRate && { bodyWeightRate: incoming.bodyWeightRate }),
      tensionPercentage: incoming?.tensionPercentage ?? local?.tensionPercentage ?? getDefaultTensionPercentage(trackingMode),
      loadingDistribution: incoming?.loadingDistribution ?? local?.loadingDistribution ?? {},
    }
    if (compareSettings(local, author)) return []

    const blocking =
      !!local &&
      ((local.trackingMode ?? 'Reps') !== trackingMode ||
        !!local.unilateral !== author.unilateral ||
        (local.bodyWeightRate ?? null) !== (author.bodyWeightRate ?? null))

    const initial: TDecision = { choice: !local ? 'author' : blocking ? '' : 'mine', name: unused(name, reserved) }

    return [{ name, local, author, blocking, initial, canKeep: !missing.has(name) }]
  })

  return { program, records, reserved, title, rows }
}

export type TComparison = ReturnType<typeof compareImport>

export const resolveImport = (comparison: TComparison, choices: TDecision[]) => {
  const { rows, reserved, title } = comparison
  const decisions = resolveNames(rows, choices, reserved)
  const errors = new Set(decisions.flatMap((decision, index) => (decision ? [] : [index])))
  const renames = new Map(decisions.flatMap((item) => (item?.rename ? [item.rename] : [])))
  const changes = decisions.flatMap((item) => item?.change ?? [])

  const impacts = reviewInOrder(comparison.records, changes)
  const program = renameImportedMovements(comparison.program, title, renames)

  return { records: impacts.at(-1) ?? comparison.records, program, impacts, errors }
}

interface IImportDecision {
  change?: IMovementChange
  rename?: [original: string, replacement: string]
}

type TConflict = TComparison['rows'][number]

const validateDecision = (row: TConflict, input: TDecision, reserved: Set<string>): IImportDecision | undefined => {
  const parsed = decisionSchema.safeParse(input)
  if (!parsed.success || !parsed.data.choice) return

  const { choice, name } = parsed.data
  if (choice === 'mine') return row.canKeep && row.local ? {} : undefined
  if (choice === 'author') return { change: { source: row.name, result: row.author } }

  const source = name.trim()
  if (!titleSchema.safeParse(source).success || reserved.has(source)) return

  return { rename: [row.name, source], change: { source, result: row.author } }
}

const resolveNames = (rows: TConflict[], choices: TDecision[], reserved: Set<string>) => {
  const occupied = new Set(reserved)

  return rows.map((row, index) => {
    const decision = validateDecision(row, choices[index], occupied)
    if (decision?.rename) occupied.add(decision.rename[1])
    return decision
  })
}

// Each conversion must see the edits made by earlier rows in this import.
const reviewInOrder = (records: IMovementRecords, changes: IMovementChange[]) => {
  let current = records
  return changes.map((change) => {
    const impact = movementImpact(current, change)
    current = impact
    return impact
  })
}

const renameImportedMovements = (program: TProgram, title: string, renames: Map<string, string>) => {
  const renamed = (name: string) => renames.get(name) ?? name

  return produce(program, (draft) => {
    draft.title = title
    if (!renames.size) return

    const exercises = draft.steps.flatMap((step) => step.exercises)
    exercises.forEach((exercise) => {
      exercise.title = renamed(exercise.title)
    })

    draft.requirements = Object.fromEntries(Object.entries(program.requirements).map(([key, value]) => [renamed(key), value]))
  })
}
