import { z } from 'zod'

import { titleSchema } from './format'
import { programTitles, missingSettings, type TProgram } from './program'
import { getDefaultTensionPercentage } from '../constants'
import { movementImpact, type IMovementRecords, type TMovementImpact } from '../movement-impact'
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
  const { rows, program, reserved, title } = comparison
  const occupied = new Set(reserved)
  const renames = new Map<string, string>()
  const impacts: TMovementImpact[] = []
  const errors = new Set<number>()
  let current = comparison.records

  rows.forEach((row, i) => {
    const parsed = decisionSchema.safeParse(choices[i])
    if (!parsed.success || !parsed.data.choice) {
      errors.add(i)
      return
    }

    const { choice, name } = parsed.data
    if (choice === 'mine') {
      if (!row.canKeep || !row.local) errors.add(i)
      return
    }

    const dest = choice === 'both' ? name.trim() : row.name
    if (choice === 'both') {
      if (!titleSchema.safeParse(dest).success || occupied.has(dest)) {
        errors.add(i)
        return
      }

      occupied.add(dest)
      renames.set(row.name, dest)
    }

    const impact = movementImpact(current, { source: dest, result: row.author })
    impacts.push(impact)
    current = impact
  })

  const steps = program.steps.map((s) => ({ ...s, exercises: s.exercises.map((e) => ({ ...e, title: renames.get(e.title) ?? e.title })) }))
  const requirements = Object.fromEntries(Object.entries(program.requirements).map(([key, value]) => [renames.get(key) ?? key, value]))

  return { records: current, program: { ...program, title, steps, requirements }, impacts, errors }
}
