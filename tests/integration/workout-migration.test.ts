import { beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import type { DocumentPickerAsset } from 'expo-document-picker'
import type { DirectoryCreateOptions } from 'expo-file-system'
import assert from 'node:assert/strict'
import { ZodError } from 'zod'

import { getWeeklyStats } from '@/features/stats/weekly-stats'
import { TrackingModes } from '@/global/constants'
import { setFormSchema } from '@/global/schemas'
import type { ISetProps } from '@/global/types'
import { EXERCISE_DATA, SESSIONS, TEMPLATES, USERS, WORKOUT_STORES, getWorkoutStoreKey } from '@/store/keys'
import type { TWorkoutStore } from '@/store/keys'
import { decodeWorkout, WORKOUT_VERSION } from '@/store/persistent-store/workout-json'

type TCollection = TWorkoutStore | typeof USERS
type TPathPart = string | MockDirectory | MockFile
type TPickResult = { canceled: true } | { canceled: false; assets: Pick<DocumentPickerAsset, 'uri' | 'name'>[] }
type TFinishPicking = (result: TPickResult) => void
type TFileTransfer = [source: string, target: string]

interface ISharedFile {
  uri: string
  text: string | undefined
}

interface ISerializedDate {
  revivingType: 'data'
  value: string
}

interface ISetFixture extends Pick<ISetProps, 'id' | 'weight' | 'reps' | 'comment'> {
  start?: ISerializedDate
  end?: ISerializedDate
  feels?: number | string | null
  side?: number | string | null
}

const files = new Map<string, string>()
const directories = new Set<string>()
const moves: TFileTransfer[] = []
const copies: TFileTransfer[] = []
const deletions: string[] = []
const shared: ISharedFile[] = []
let interceptMove: ((source: string, target: string) => void) | undefined
let interceptCopy: ((target: string) => void) | undefined
let interceptDelete: ((uri: string) => void) | undefined
let pickDocument: () => Promise<TPickResult>
let failAfterWriting: boolean
const alertUser = mock<(message?: string) => void>(() => {})

const readFile = (uri: string) => {
  const text = files.get(uri)
  if (text === undefined) throw new Error('File is missing')
  return text
}

const sharedText = (index: number) => {
  const text = shared[index].text
  assert.ok(text !== undefined)
  return text
}

class MockDirectory {
  uri: string

  constructor(...parts: TPathPart[]) {
    this.uri = parts
      .map((part) => (typeof part === 'string' ? part : part.uri))
      .join('/')
      .replace(/\/$/, '')
  }
  get exists() {
    return directories.has(this.uri)
  }
  create({ intermediates }: DirectoryCreateOptions = {}) {
    if (intermediates) {
      for (let end = this.uri.lastIndexOf('/'); end > 0; end = this.uri.lastIndexOf('/', end - 1)) {
        directories.add(this.uri.slice(0, end))
      }
    }
    directories.add(this.uri)
  }
  get name() {
    return this.uri.split('/').at(-1)
  }
  list() {
    const children = (entries: Iterable<string>) => [...entries].filter((uri) => uri.slice(0, uri.lastIndexOf('/')) === this.uri)
    return [...children(directories).map((uri) => new MockDirectory(uri)), ...children(files.keys()).map((uri) => new MockFile(uri))]
  }
  delete() {
    interceptDelete?.(this.uri)
    for (const uri of directories) {
      if (uri === this.uri || uri.startsWith(this.uri + '/')) directories.delete(uri)
    }
    for (const uri of files.keys()) {
      if (uri.startsWith(this.uri + '/')) files.delete(uri)
    }
  }
}

class MockFile {
  uri: string

  constructor(...parts: TPathPart[]) {
    this.uri = parts
      .map((part) => (typeof part === 'string' ? part : part.uri))
      .join('/')
      .replace('//', '/')
  }
  get exists() {
    return files.has(this.uri)
  }
  get name() {
    return this.uri.split('/').at(-1)
  }
  create() {
    if (this.exists) throw new Error('File already exists')
    files.set(this.uri, '')
  }
  delete() {
    interceptDelete?.(this.uri)
    files.delete(this.uri)
    deletions.push(this.uri)
  }
  writeSync(text: string) {
    if (failAfterWriting && this.uri.endsWith('.pending')) {
      files.set(this.uri, text.slice(0, 10))
      throw new Error('Interrupted staging')
    }
    files.set(this.uri, text)
  }
  textSync() {
    return readFile(this.uri)
  }
  async text() {
    return this.textSync()
  }
  bytesSync() {
    return new TextEncoder().encode(this.textSync())
  }
  copySync(target: MockFile) {
    if (target.exists) throw new Error('Expo copy destination already exists')
    files.set(target.uri, this.textSync())
    copies.push([this.uri, target.uri])
    interceptCopy?.(target.uri)
  }
  moveSync(target: MockFile) {
    if (target.exists) throw new Error('Expo move destination already exists')
    interceptMove?.(this.uri, target.uri)
    const source = this.uri
    files.set(target.uri, this.textSync())
    files.delete(source)
    moves.push([source, target.uri])
    this.uri = target.uri
  }
}

mock.module('expo-file-system', () => ({
  File: MockFile,
  Directory: MockDirectory,
  Paths: { cache: new MockDirectory('/cache'), document: new MockDirectory('/documents') },
}))
mock.module('expo-document-picker', () => ({ getDocumentAsync: () => pickDocument() }))
mock.module('expo-sharing', () => ({ shareAsync: async (uri: string) => shared.push({ uri, text: files.get(uri) }) }))

globalThis.alert = alertUser

const { useExerciseDataStore } = await import('@/store/persistent-store/exercise-data-store')
const { useSessionsStore } = await import('@/store/persistent-store/sessions-store')
const { useTemplatesStore } = await import('@/store/persistent-store/templates-store')
const { getActiveUsername, useUsersStore } = await import('@/store/persistent-store/users-store')
const { relocateLegacyStores, replaceStoreFile, resolveStoreFile } = await import('@/store/persistent-store/store-files')

const stores = { [SESSIONS]: useSessionsStore, [TEMPLATES]: useTemplatesStore, [EXERCISE_DATA]: useExerciseDataStore }
const start: ISerializedDate = { revivingType: 'data', value: '2026-12-05T06:15:00.000Z' }
const end: ISerializedDate = { revivingType: 'data', value: '2026-12-05T06:15:30.000Z' }
const repDefaults = { trackingMode: TrackingModes.Reps, tensionPercentage: 75 }
const envelope = (collection: TWorkoutStore, data: unknown, version = 0) => ({ version, state: { [collection]: data } })
const raw = (collection: TWorkoutStore, data: unknown, version = 0) => JSON.stringify(envelope(collection, data, version))
const path = (collection: TCollection, user?: string, extension = 'json', root = '/documents/dyelry') => {
  const key = collection === USERS ? USERS : getWorkoutStoreKey(collection, user)
  return `${root}/${key}/${key}.${extension}`
}
const seedFile = (collection: TCollection, text: string, user?: string, extension?: string, root?: string) => {
  const uri = path(collection, user, extension, root)
  directories.add(uri.slice(0, uri.lastIndexOf('/')))
  files.set(uri, text)
  return uri
}
const seedCache = (collection: TCollection, text: string, user?: string, extension?: string) => seedFile(collection, text, user, extension, '/cache')

const confirmImport = async () => true

const pick = (text: string, name = 'backup.json') => {
  const uri = `/picked/${encodeURIComponent(name)}`
  files.set(uri, text)
  pickDocument = async () => ({ canceled: false, assets: [{ uri, name }] })
  return uri
}

const workout = (sets: ISetFixture[], title = 'Push') => [
  {
    id: 'session',
    title,
    metadata: { untouched: true, start: '2026-12-06T00:00:00.000Z', end: { ...end, extra: 'retain format' } },
    exercises: [{ id: 'press', title: 'Press', sets }],
  },
]
const legacySets = [
  { id: 'one', feels: 1, side: 0, start, end, weight: 20, reps: 2 },
  { id: 'two', feels: 2, side: 1, weight: 15, reps: 2 },
  { id: 'three', feels: 3, weight: 10, reps: 1 },
  { id: 'four', feels: 4, comment: 'hard' },
  { id: 'five', feels: 5 },
  { id: 'six' },
] satisfies ISetFixture[]
const currentSets = legacySets.map((set, index) => ({
  ...set,
  ...(Object.hasOwn(set, 'feels') ? { feels: ['LikeNothing', 'Easy', 'Ok', 'Hard', 'Failed'][index] } : {}),
  ...(set.side !== undefined ? { side: ['Left', 'Right'][set.side] } : {}),
}))

beforeEach(() => {
  files.clear()
  directories.clear()
  directories.add('/cache')
  shared.length = 0
  interceptMove = undefined
  interceptCopy = undefined
  interceptDelete = undefined
  failAfterWriting = false
  pickDocument = async () => ({ canceled: true })
  alertUser.mockClear()
  useUsersStore.getState().load()
  moves.length = 0
  copies.length = 0
  deletions.length = 0
})

describe('workout store actions', () => {
  for (const collection of [SESSIONS, TEMPLATES] as const) {
    test(`reports ${collection} mutations, unchanged edits and missing targets`, () => {
      const store = stores[collection]
      const unchanged = { id: 'other', title: 'Other workout' }
      const uri = seedFile(collection, raw(collection, [unchanged], WORKOUT_VERSION))
      store.load()
      const actions = store.getState()
      const saved = () => decodeWorkout(readFile(uri), collection, uri, true).envelope.state[collection]
      const work = { id: 'work', title: 'Original', comment: 'Keep' }
      const exercise = { id: 'exercise', title: 'Press' }

      const initial = store.getState()
      expect(actions.editSession(work.id, { title: 'Missing' })).toBe('failure')
      expect(actions.deleteSession(work.id)).toBe('failure')
      expect(actions.addExercise(work.id, exercise)).toBe('failure')
      expect(actions.editExercise(work.id, exercise.id, { title: 'Missing' })).toBe('failure')
      expect(actions.deleteExercise(work.id, exercise.id)).toBe('failure')
      expect(actions.addSet(work.id, exercise.id, { id: 'set' })).toBe('failure')
      expect(actions.editSet(work.id, exercise.id, 'set', { reps: 1 })).toBe('failure')
      expect(actions.deleteSet(work.id, exercise.id, 'set')).toBe('failure')
      expect(store.getState()).toBe(initial)
      expect(moves).toHaveLength(0)

      const publications = () => moves.filter(([from, to]) => from.endsWith('.pending') && to === uri).length
      expect(actions.addSession(work)).toBe('success')
      expect(actions.editSession(work.id, { title: 'Edited' })).toBe('success')
      expect(actions.editSession(work.id, { title: 'Edited' })).toBe('success')
      expect(actions.addSet(work.id, exercise.id, { id: 'set' })).toBe('failure')
      expect(actions.deleteExercise(work.id, exercise.id)).toBe('failure')
      expect(publications()).toBe(2)
      expect(saved()).toEqual([unchanged, { ...work, title: 'Edited' }])

      expect(actions.addExercise(work.id, exercise)).toBe('success')
      expect(actions.editExercise(work.id, exercise.id, { comment: 'Warm up' })).toBe('success')
      expect(actions.editExercise(work.id, exercise.id, { comment: 'Warm up' })).toBe('success')
      expect(actions.deleteSet(work.id, exercise.id, 'set')).toBe('failure')
      expect(publications()).toBe(4)
      expect(saved()).toEqual([unchanged, { ...work, title: 'Edited', exercises: [{ ...exercise, comment: 'Warm up' }] }])

      const entry = collection === TEMPLATES ? { id: 'set' } : { id: 'set', weight: 20 }
      const changes = collection === TEMPLATES ? { side: 'Right' as const } : { reps: 8 }
      expect(actions.addSet(work.id, exercise.id, entry)).toBe('success')
      expect(actions.editSet(work.id, exercise.id, 'set', changes)).toBe('success')
      expect(actions.editSet(work.id, exercise.id, 'set', changes)).toBe('success')
      const beforeMissingIds = readFile(uri)
      expect(actions.editSet(work.id, exercise.id, 'missing', { reps: 8 })).toBe('failure')
      expect(actions.deleteSet(work.id, exercise.id, 'missing')).toBe('failure')
      expect(actions.deleteExercise(work.id, 'missing')).toBe('failure')
      expect(publications()).toBe(6)
      expect(readFile(uri)).toBe(beforeMissingIds)
      expect(saved()).toEqual([
        unchanged,
        { ...work, title: 'Edited', exercises: [{ ...exercise, comment: 'Warm up', sets: [{ ...entry, ...changes }] }] },
      ])

      expect(actions.deleteSet(work.id, exercise.id, 'set')).toBe('success')
      expect(saved()).toEqual([unchanged, { ...work, title: 'Edited', exercises: [{ ...exercise, comment: 'Warm up', sets: [] }] }])
      expect(actions.deleteExercise(work.id, exercise.id)).toBe('success')
      expect(saved()).toEqual([unchanged, { ...work, title: 'Edited', exercises: [] }])
      expect(actions.deleteSession(work.id)).toBe('success')
      expect(saved()).toEqual([unchanged])
      actions.clearSessions()
      actions.clearSessions()
      expect(publications()).toBe(11)
      expect(saved()).toEqual([])
    })

    test(`keeps ${collection} live state and file intact after failed publication, then retries in isolation`, () => {
      const otherCollection = collection === SESSIONS ? TEMPLATES : SESSIONS
      const store = stores[collection]
      const otherStore = stores[otherCollection]
      const username = 'Active Profile'
      const original = raw(collection, workout([], 'Active'), WORKOUT_VERSION)
      const inactive = raw(collection, workout([], 'Inactive'), WORKOUT_VERSION)
      const other = raw(otherCollection, workout([], 'Other collection'), WORKOUT_VERSION)
      const uri = seedFile(collection, original, username)
      const inactiveUri = seedFile(collection, inactive, 'Inactive Profile')
      const otherUri = seedFile(otherCollection, other, username)
      useUsersStore.getState().selectUser(username)
      store.load(username)
      otherStore.load(username)
      const live = store.getState()
      const otherLive = otherStore.getState()

      interceptMove = (from, to) => {
        if (from.endsWith('.pending') && to === uri) throw new Error('Interrupted publication')
      }
      expect(live.editSession('session', { title: 'Edited' })).toBe('failure')
      expect(alertUser).toHaveBeenCalledTimes(1)
      expect(store.getState()).toBe(live)
      expect(readFile(uri)).toBe(original)

      interceptMove = undefined
      expect(live.editSession('session', { title: 'Edited' })).toBe('success')
      store.load(username)
      const restored = collection === SESSIONS ? useSessionsStore.getState().sessions : useTemplatesStore.getState().templates
      expect(restored[0].title).toBe('Edited')

      live.clearSessions()
      expect(JSON.parse(readFile(uri))).toEqual(envelope(collection, [], WORKOUT_VERSION))
      expect(readFile(inactiveUri)).toBe(inactive)
      expect(readFile(otherUri)).toBe(other)
      expect(otherStore.getState()).toBe(otherLive)
    })
  }

  test('reports Exercise Data outcomes and preserves a rejected edit for retry', () => {
    const store = useExerciseDataStore
    const original = raw(
      EXERCISE_DATA,
      { Press: { ...repDefaults, loadingDistribution: { Pecs: 50 }, unilateral: false, bodyWeightRate: 0.5 } },
      WORKOUT_VERSION,
    )
    const uri = seedFile(EXERCISE_DATA, original)
    store.load()
    const live = store.getState()

    expect(live.editExerciseData('Missing', {})).toBe('failure')
    expect(live.deleteExerciseData('Missing')).toBe('failure')
    alertUser.mockClear()
    failAfterWriting = true
    expect(live.editExerciseData('Press', { loadingDistribution: { Pecs: 50 }, unilateral: false, bodyWeightRate: 0.5 })).toBe('success')
    expect(alertUser).not.toHaveBeenCalled()
    expect(store.getState()).toBe(live)
    expect(moves).toHaveLength(0)

    expect(live.editExerciseData('Press', { unilateral: true })).toBe('failure')
    expect(alertUser).toHaveBeenCalledTimes(1)
    expect(store.getState()).toBe(live)
    expect(readFile(uri)).toBe(original)

    failAfterWriting = false
    expect(live.editExerciseData('Press', { loadingDistribution: { Pecs: 0 }, unilateral: true })).toBe('success')
    expect(store.getState().exerciseData.Press).toEqual({ ...repDefaults, loadingDistribution: { Pecs: 0 }, unilateral: true, bodyWeightRate: 0.5 })
    expect(live.deleteExerciseData('Press')).toBe('success')
    expect(live.addExerciseData('Row', { ...repDefaults, loadingDistribution: {} })).toBe('success')
    expect(JSON.parse(readFile(uri))).toEqual(envelope(EXERCISE_DATA, { Row: { ...repDefaults, loadingDistribution: {} } }, WORKOUT_VERSION))
  })
})

describe('versioned workout data', () => {
  const exerciseDataBackup = (version: 0 | 1) => ({
    version,
    state: {
      exerciseData: {
        Press: { loadingDistribution: version === 0 ? { 0: 50 } : { Pecs: 50 }, unilateral: true, bodyWeightRate: 80 },
        Hang: { trackingMode: TrackingModes.Time, loadingDistribution: version === 0 ? { 6: 100 } : { Forearms: 100 } },
        Pause: { trackingMode: TrackingModes.Time, tensionPercentage: 0, loadingDistribution: {}, note: 'retained' },
        Squat: { ...repDefaults, tensionPercentage: 60, loadingDistribution: {} },
      },
      unrelated: { kept: true },
    },
    extra: ['retained'],
  })

  const migratedExerciseData = {
    Press: { ...repDefaults, loadingDistribution: { Pecs: 50 }, unilateral: true, bodyWeightRate: 80 },
    Hang: { trackingMode: TrackingModes.Time, tensionPercentage: 100, loadingDistribution: { Forearms: 100 } },
    Pause: { trackingMode: TrackingModes.Time, tensionPercentage: 0, loadingDistribution: {}, note: 'retained' },
    Squat: { ...repDefaults, tensionPercentage: 60, loadingDistribution: {} },
  }

  test('migrates a version 1 local Exercise Data file once, then reopens and exports it', async () => {
    const original = exerciseDataBackup(1)
    const path = seedFile(EXERCISE_DATA, JSON.stringify(original))
    const sessions = seedFile(SESSIONS, raw(SESSIONS, workout(currentSets), 1))
    const otherCollection = readFile(sessions)
    useExerciseDataStore.load()
    const migrated = { ...original, version: WORKOUT_VERSION, state: { ...original.state, exerciseData: migratedExerciseData } }
    expect(JSON.parse(readFile(path))).toEqual(migrated)
    const moveCount = moves.length

    useExerciseDataStore.load()
    await useExerciseDataStore.exportBackup()
    expect(moves).toHaveLength(moveCount)
    expect(useExerciseDataStore.getState().exerciseData).toEqual(migratedExerciseData)
    expect(JSON.parse(sharedText(0))).toEqual(migrated)
    expect(readFile(sessions)).toBe(otherCollection)
  })

  test.each([0, 1] as const)('imports a version %s Exercise Data backup without changing the source', async (version) => {
    const original = exerciseDataBackup(version)
    const source = pick(JSON.stringify(original))
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    useExerciseDataStore.load()
    await useExerciseDataStore.exportBackup()
    expect(useExerciseDataStore.getState().exerciseData).toEqual(migratedExerciseData)
    expect(JSON.parse(sharedText(0))).toEqual({
      ...original,
      version: WORKOUT_VERSION,
      state: { ...original.state, exerciseData: migratedExerciseData },
    })
    expect(readFile(source)).toBe(JSON.stringify(original))
  })

  for (const collection of [SESSIONS, TEMPLATES] as const) {
    test(`migrates all ${collection} values, optional fields, timestamps and unrelated metadata`, () => {
      const store = stores[collection]
      const legacy = workout(legacySets)
      const value = { version: 0, state: { [collection]: legacy, notes: ['unchanged'] }, extra: { schema: 'retain' } }
      const uri = seedFile(collection, JSON.stringify(value))
      store.load()
      const expectedSets = collection === SESSIONS ? currentSets : currentSets.map(({ id, side }) => ({ id, ...(side && { side }) }))
      const expected = { ...value, version: WORKOUT_VERSION, state: { ...value.state, [collection]: workout(expectedSets) } }
      expect(JSON.parse(readFile(uri))).toEqual(expected)
      const workouts = collection === SESSIONS ? stores[collection].getState().sessions : stores[collection].getState().templates
      const sets = workouts[0].exercises?.[0].sets
      const lastSet = sets?.at(-1)
      assert.ok(sets && lastSet)
      expect(Object.hasOwn(lastSet, 'feels')).toBe(false)

      if (collection === SESSIONS) {
        const [set] = sets
        expect(set.start).toEqual(new Date(start.value))
        expect(set.end).toEqual(new Date(end.value))
      }

      const moveCount = moves.length
      store.load()
      expect(moves).toHaveLength(moveCount)
      expect(JSON.parse(readFile(uri))).toEqual(expected)

      store.getState().editSession('session', { comment: 'changed' })
      const updated = JSON.parse(readFile(uri))
      expect(updated.extra).toEqual(value.extra)
      expect(updated.state.notes).toEqual(value.state.notes)
      expect(updated.state[collection][0].comment).toBe('changed')
      expect(updated.state[collection][0].metadata).toEqual(legacy[0].metadata)
      expect(updated.state[collection][0].exercises[0].sets).toEqual(expectedSets)
    })

    test(`handles legacy null measurements in ${collection} through current export and saves`, async () => {
      const store = stores[collection]
      const legacy = workout([
        { id: 'weight', weight: Number('unavailable'), reps: 2, side: 0, feels: 1 },
        { id: 'reps', weight: 10, reps: Number('unavailable'), side: 1, feels: 2 },
      ])
      const current = [
        { id: 'weight', weight: null, reps: 2, side: 'Left', feels: 'LikeNothing' },
        { id: 'reps', weight: 10, reps: null, side: 'Right', feels: 'Easy' },
      ] satisfies ISetProps[]
      const uri = seedFile(collection, raw(collection, legacy))
      store.load()
      const workouts = collection === SESSIONS ? stores[collection].getState().sessions : stores[collection].getState().templates
      if (collection === TEMPLATES) {
        const structure = current.map(({ id, side }) => ({ id, side }))
        expect(workouts[0].exercises?.[0].sets).toEqual(structure)
        await store.exportBackup()
        expect(JSON.parse(sharedText(0))).toEqual(envelope(collection, workout(structure), WORKOUT_VERSION))
        return
      }
      expect(workouts[0].exercises?.[0].sets).toEqual(current)
      await store.exportBackup()
      expect(JSON.parse(sharedText(0))).toEqual(envelope(collection, workout(current), WORKOUT_VERSION))

      pick(sharedText(0))
      await store.importBackup(undefined, confirmImport)
      const editedWeight = setFormSchema.parse({ weight: null, reps: '3', side: 'Left', feels: 'LikeNothing', comment: 'edited' })
      const editedReps = setFormSchema.parse({ weight: '0', reps: null, side: 'Right', feels: 'Easy', comment: 'edited' })
      expect(editedWeight).toMatchObject({ weight: null, reps: 3 })
      expect(editedReps).toMatchObject({ weight: 0, reps: null })
      store.getState().editSet('session', 'press', 'weight', editedWeight)
      store.getState().editSet('session', 'press', 'reps', editedReps)
      await store.exportBackup()
      expect(JSON.parse(readFile(uri))).toEqual(
        envelope(
          collection,
          workout([
            { id: 'weight', ...editedWeight },
            { id: 'reps', ...editedReps },
          ]),
          WORKOUT_VERSION,
        ),
      )
      expect(shared[1].text).toBe(files.get(uri))
    })
  }

  test('retains old null muscle percentages and body-weight rates through import, export and saves', async () => {
    // The old percentage guard accepted negative infinity, and the old rate editor saved truthy numbers.
    const legacy = { Press: { loadingDistribution: { 0: Number('-Infinity'), 18: 50 }, bodyWeightRate: Number('1e309') } }
    const current = { Press: { ...repDefaults, loadingDistribution: { Pecs: null, Calves: 50 }, bodyWeightRate: null } }
    pick(raw(EXERCISE_DATA, legacy))
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    expect(useExerciseDataStore.getState().exerciseData).toEqual(current)
    await useExerciseDataStore.exportBackup()
    expect(JSON.parse(sharedText(0))).toEqual(envelope(EXERCISE_DATA, current, WORKOUT_VERSION))

    pick(sharedText(0))
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    useExerciseDataStore.getState().editExerciseData('Press', { unilateral: true })
    await useExerciseDataStore.exportBackup()
    expect(JSON.parse(sharedText(1))).toEqual(envelope(EXERCISE_DATA, { Press: { ...current.Press, unilateral: true } }, WORKOUT_VERSION))
  })

  test('migrates every muscle and preserves a sparse distribution including an explicit zero', () => {
    const names = [
      'Pecs',
      'FrontDelts',
      'SideDelts',
      'RearDelts',
      'Bis',
      'Tris',
      'Forearms',
      'Abs',
      'Obliques',
      'UpperTraps',
      'LowerTraps',
      'Lats',
      'Erectors',
      'Quads',
      'Hams',
      'Glutes',
      'Abductors',
      'Adductors',
      'Calves',
    ]
    const all = Object.fromEntries(names.map((_, index) => [String(index), index + 0.5]))
    const expected = Object.fromEntries(names.map((name, index) => [name, index + 0.5]))
    const result = decodeWorkout(
      raw(EXERCISE_DATA, {
        All: { loadingDistribution: all, unilateral: false, bodyWeightRate: 0 },
        Sparse: { loadingDistribution: { 0: 0, 18: 80 } },
        Empty: { loadingDistribution: {} },
      }),
      EXERCISE_DATA,
      'Exercise Data',
    )
    expect(result.envelope.state.exerciseData).toEqual({
      All: { ...repDefaults, loadingDistribution: expected, unilateral: false, bodyWeightRate: 0 },
      Sparse: { ...repDefaults, loadingDistribution: { Pecs: 0, Calves: 80 } },
      Empty: { ...repDefaults, loadingDistribution: {} },
    })
  })

  test('uses the last value for repeated keys in a legacy workout file and a current backup', async () => {
    const legacy = '{"version":0,"state":{"exerciseData":{"Press":{"loadingDistribution":{"0":"discarded","\\u0030":50}}}}}'
    const uri = seedFile(EXERCISE_DATA, legacy)
    useExerciseDataStore.load()
    expect(JSON.parse(readFile(uri))).toEqual(
      envelope(EXERCISE_DATA, { Press: { ...repDefaults, loadingDistribution: { Pecs: 50 } } }, WORKOUT_VERSION),
    )

    const backup = '{"version":1,"state":{"exerciseData":{"Press":{"loadingDistribution":{"Pecs":"discarded","Pecs":20}}}}}'
    const source = pick(backup)
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    expect(useExerciseDataStore.getState().exerciseData).toEqual({ Press: { ...repDefaults, loadingDistribution: { Pecs: 20 } } })
    expect(JSON.parse(readFile(uri))).toEqual(
      envelope(EXERCISE_DATA, { Press: { ...repDefaults, loadingDistribution: { Pecs: 20 } } }, WORKOUT_VERSION),
    )
    expect(files.get(source)).toBe(backup)
    expect(alertUser).not.toHaveBeenCalled()
  })

  for (const collection of WORKOUT_STORES) {
    test(`normalizes only local version 0 placeholders and exports untouched ${collection} as version ${WORKOUT_VERSION}`, async () => {
      const placeholder = '{"state":{},"version":0}'
      const collectionValue = collection === EXERCISE_DATA ? {} : []
      expect(() => decodeWorkout(placeholder, collection, 'Import')).toThrow('Missing collection')
      expect(() => decodeWorkout('{"state":{},"version":1}', collection, collection, true)).toThrow('Missing collection')
      expect(() => decodeWorkout('{"state":{"unexpected":[]},"version":0}', collection, collection, true)).toThrow('Missing collection')
      const uri = seedFile(collection, placeholder)
      await stores[collection].exportBackup()
      expect(JSON.parse(sharedText(0))).toEqual(envelope(collection, collectionValue, WORKOUT_VERSION))
      expect(files.get(uri)).toBe(shared[0].text)
    })

    test(`round trips legacy and current ${collection} through the picker and sharing paths`, async () => {
      const store = stores[collection]
      const legacy = collection === EXERCISE_DATA ? { Press: { loadingDistribution: { 0: 50 } } } : workout(legacySets)
      const current =
        collection === EXERCISE_DATA
          ? { Press: { ...repDefaults, loadingDistribution: { Pecs: 50 } } }
          : workout(collection === SESSIONS ? currentSets : currentSets.map(({ id, side }) => ({ id, ...(side && { side }) })))
      const source = pick(raw(collection, legacy))
      await store.importBackup(undefined, confirmImport)
      await store.exportBackup()
      expect(JSON.parse(sharedText(0))).toEqual(envelope(collection, current, WORKOUT_VERSION))
      expect(files.get(source)).toBe(raw(collection, legacy))
      const exported = sharedText(0)
      pick(exported)
      await store.importBackup(undefined, confirmImport)
      await store.exportBackup()
      expect(shared[1].text).toBe(exported)
      expect(alertUser).not.toHaveBeenCalled()
    })
  }
})

describe('backup import confirmation', () => {
  test('reports a synchronous picker failure and rejected confirmation without replacing the backup destination', async () => {
    const original = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, original)
    useSessionsStore.load()
    const live = useSessionsStore.getState()
    const confirm = mock(async () => {
      throw new Error('Confirmation interrupted')
    })
    const pickerError = 'Native picker unavailable'
    pickDocument = () => {
      throw pickerError
    }
    await useSessionsStore.importBackup(undefined, confirm)
    expect(confirm).not.toHaveBeenCalled()

    const backup = raw(SESSIONS, workout(currentSets, 'Restored'), WORKOUT_VERSION)
    const source = pick(backup)
    await useSessionsStore.importBackup(undefined, confirm)

    expect(confirm).toHaveBeenCalledTimes(1)
    expect(alertUser.mock.calls).toEqual([[expect.stringContaining(pickerError)], [expect.stringContaining('Confirmation interrupted')]])
    expect(useSessionsStore.getState()).toBe(live)
    expect(readFile(uri)).toBe(original)
    expect(readFile(source)).toBe(backup)
    expect(moves).toHaveLength(0)
  })

  test('does not request confirmation if the picker is canceled', async () => {
    const original = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, original)
    useSessionsStore.load()
    const live = useSessionsStore.getState()
    const confirm = mock(confirmImport)

    await useSessionsStore.importBackup(undefined, confirm)

    expect(confirm).not.toHaveBeenCalled()
    expect(useSessionsStore.getState()).toBe(live)
    expect(readFile(uri)).toBe(original)
    expect(moves).toHaveLength(0)
    expect(alertUser).not.toHaveBeenCalled()
  })

  test('passes the display filename and preserves the source and destination if confirmation is declined', async () => {
    const original = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, original)
    useSessionsStore.load()
    const live = useSessionsStore.getState()
    const filename = 'Workout 100% & progress.json'
    const backup = raw(SESSIONS, workout(legacySets, 'Restored'))
    const source = pick(backup, filename)
    const confirm = mock<(filename: string) => Promise<boolean>>(async () => false)

    await useSessionsStore.importBackup(undefined, confirm)

    expect(confirm.mock.calls).toEqual([[filename]])
    expect(useSessionsStore.getState()).toBe(live)
    expect(readFile(uri)).toBe(original)
    expect(readFile(source)).toBe(backup)
    expect(moves).toHaveLength(0)
    expect(alertUser).not.toHaveBeenCalled()
  })

  test('writes the validated contents even if the picked file changes while confirmation is pending', async () => {
    const original = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, original)
    useSessionsStore.load()
    const live = useSessionsStore.getState()
    const source = pick(raw(SESSIONS, workout(legacySets, 'Validated')))
    const prompted = Promise.withResolvers<void>()
    const confirmation = Promise.withResolvers<boolean>()
    const pending = useSessionsStore.importBackup(undefined, () => {
      prompted.resolve()
      return confirmation.promise
    })

    await prompted.promise
    expect(readFile(uri)).toBe(original)
    expect(useSessionsStore.getState()).toBe(live)
    const changed = raw(SESSIONS, workout(currentSets, 'Changed after validation'), WORKOUT_VERSION)
    files.set(source, changed)
    confirmation.resolve(true)
    await pending

    expect(readFile(uri)).toBe(raw(SESSIONS, workout(currentSets, 'Validated'), WORKOUT_VERSION))
    expect(useSessionsStore.getState().sessions[0].title).toBe('Validated')
    expect(readFile(source)).toBe(changed)
  })
})

describe('rejections', () => {
  const cases: [collection: TWorkoutStore, invalid: string, reason: RegExp][] = [
    [SESSIONS, raw(SESSIONS, workout([...legacySets, { id: 'bad', feels: 99 }])), /Unknown feels value 99/],
    [SESSIONS, raw(SESSIONS, workout([{ id: 'bad', feels: null, weight: null }])), /Unknown feels value null/],
    [TEMPLATES, raw(TEMPLATES, workout([{ id: 'bad', side: 0 }]), 1), /Unknown side value 0/],
    [TEMPLATES, raw(TEMPLATES, workout([{ id: 'bad', side: null, reps: null }]), 1), /Unknown side value null/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: { Pecs: 25 } } }), /Unknown loadingDistribution key "Pecs"/],
    [
      EXERCISE_DATA,
      '{"version":1,"state":{"exerciseData":{"Press":{"loadingDistribution":{"Pecs":15,"Pecs":"bad"}}}}}',
      /Invalid loadingDistribution percentage/,
    ],
    [SESSIONS, raw(SESSIONS, [], 4), /Unsupported version 4/],
    [SESSIONS, raw(TEMPLATES, [], 1), /Missing collection "sessions"/],
    [TEMPLATES, '{"version":0,"state":{"templates":{}}}', /templates|array/],
    [EXERCISE_DATA, '{"version":0,"state":{"exerciseData":{"Early":{"loadingDistribution":{}},"Late":{"loadingDistribution":{"2":"bad"}}}}}', /Late/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: null, bodyWeightRate: null } }), /loadingDistribution/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: {} } }, WORKOUT_VERSION), /tensionPercentage/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: {}, tensionPercentage: null } }, 1), /tensionPercentage/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: {}, trackingMode: 'Timer' } }, 1), /trackingMode/],
    [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: {}, tensionPercentage: 101 } }, WORKOUT_VERSION), /tensionPercentage/],
    [SESSIONS, '{"version":0,"state":{"sessions":[{"id":"broken","exercises":[{"id":"e","title":"Press","sets":{}}]}]}}', /sets/],
    [SESSIONS, '{"version":0,"state":[]}', /state/],
    [TEMPLATES, '{"version":1,"state":', /templates/],
    [TEMPLATES, '{"state":{"templates":[]}}', /version/],
  ]
  for (const [collection, invalid, reason] of cases) {
    test(`rejects ${collection} matching ${reason} on load, export and import`, async () => {
      const store = stores[collection]
      const getCollection = (state: Partial<Record<TWorkoutStore, unknown>>) => state[collection]
      const valid = raw(
        collection,
        collection === EXERCISE_DATA
          ? { Press: { ...repDefaults, loadingDistribution: { Pecs: 25 } } }
          : workout(collection === SESSIONS ? currentSets : [{ id: 'structure' }]),
        WORKOUT_VERSION,
      )
      const key = seedFile(collection, valid)
      store.load()
      const live = store.getState()
      const source = pick(invalid)
      const confirm = mock(confirmImport)
      await store.importBackup(undefined, confirm)
      expect(confirm).not.toHaveBeenCalled()
      expect(alertUser.mock.calls[0][0]).toContain(`Import ${collection}: `)
      expect(alertUser.mock.calls[0][0]).toMatch(reason)
      expect(files.get(source)).toBe(invalid)
      expect(files.get(key)).toBe(valid)
      expect(store.getState()).toBe(live)

      files.set(key, invalid)
      expect(() => store.load()).toThrow(reason)
      if (collection === EXERCISE_DATA) stores[collection].getState().clearExerciseData()
      else stores[collection].getState().clearSessions()
      expect(store.getState()).toBe(live)
      await store.exportBackup()
      expect(shared).toHaveLength(0)
      expect(files.get(key)).toBe(invalid)
      expect(moves).toHaveLength(0)

      files.set(key, valid)
      store.load()
      expect(getCollection(store.getState())).toEqual(getCollection(live))
    })
  }
  test('a valid import repairs a rejected local file and unlocks later saves', async () => {
    const invalid = raw(SESSIONS, workout([{ id: 'bad', side: 72 }]))
    const uri = seedFile(SESSIONS, invalid)
    expect(() => useSessionsStore.load()).toThrow('Unknown side value 72')
    const source = pick(raw(SESSIONS, workout(legacySets)))
    await useSessionsStore.importBackup(undefined, confirmImport)
    useSessionsStore.getState().editSet('session', 'press', 'one', { side: 'Right' })
    expect(JSON.parse(readFile(uri)).state.sessions[0].exercises[0].sets[0].side).toBe('Right')
    expect(files.get(source)).toBe(raw(SESSIONS, workout(legacySets)))
  })
})

describe('recoverable writes and account routing', () => {
  test('tries rollback before rethrowing the original publication failure', () => {
    const existing = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, existing)
    const previous = path(SESSIONS, undefined, 'previous')
    const staged = path(SESSIONS, undefined, 'pending')
    const publishError = { step: 'publish' }
    const rollbackError = { step: 'rollback' }
    const order: string[] = []
    interceptMove = (from, to) => {
      order.push(`${from} -> ${to}`)
      if (from === staged) throw publishError
      if (from === previous) throw rollbackError
    }
    {
      using warning = spyOn(console, 'warn').mockImplementation(() => {
        order.push('warn')
      })
      assert.throws(
        () => replaceStoreFile(SESSIONS, raw(SESSIONS, [], WORKOUT_VERSION)),
        (error) => error === publishError,
      )
      expect(order).toEqual([`${uri} -> ${previous}`, `${staged} -> ${uri}`, `${previous} -> ${uri}`, 'warn'])
      expect(warning).toHaveBeenCalledTimes(1)
      expect(warning.mock.calls[0][1]).toBe(rollbackError)
      expect(files.has(uri)).toBe(false)
      expect(readFile(previous)).toBe(existing)
    }

    interceptMove = undefined
    expect(resolveStoreFile(SESSIONS).textSync()).toBe(existing)
    expect(files.has(previous)).toBe(false)
  })

  test('warns about unsuccessful cleanup after publishing the replacement', () => {
    const existing = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const replacement = raw(SESSIONS, [], WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, existing)
    const previous = path(SESSIONS, undefined, 'previous')
    const cleanupError = { step: 'cleanup' }
    interceptDelete = (target) => {
      expect(target).toBe(previous)
      expect(readFile(uri)).toBe(replacement)
      throw cleanupError
    }
    using warning = spyOn(console, 'warn').mockImplementation(() => {})
    replaceStoreFile(SESSIONS, replacement)
    expect(warning).toHaveBeenCalledTimes(1)
    expect(warning.mock.calls[0][1]).toBe(cleanupError)
    expect(readFile(previous)).toBe(existing)
    expect(resolveStoreFile(SESSIONS).textSync()).toBe(replacement)
  })

  test('leaves the original live file in place when staging is interrupted and can retry', () => {
    const original = raw(SESSIONS, workout(legacySets))
    const uri = seedFile(SESSIONS, original)
    failAfterWriting = true
    expect(() => useSessionsStore.load()).toThrow('Interrupted staging')
    expect(files.get(uri)).toBe(original)
    expect(moves).toHaveLength(0)
    failAfterWriting = false
    useSessionsStore.load()
    expect(JSON.parse(readFile(uri)).version).toBe(WORKOUT_VERSION)
    expect(files.has(path(SESSIONS, undefined, 'pending'))).toBe(false)
  })

  test('recovers the previous file when staging cannot be installed or restored immediately', () => {
    const original = raw(TEMPLATES, workout(legacySets))
    const uri = seedFile(TEMPLATES, original)
    const backup = path(TEMPLATES, undefined, 'previous')
    interceptMove = (source) => {
      if (source.endsWith('.pending') || source.endsWith('.previous')) throw new Error('Interrupted move')
    }
    {
      using warning = spyOn(console, 'warn').mockImplementation(() => {})
      expect(() => useTemplatesStore.load()).toThrow('Interrupted move')
      expect(warning).toHaveBeenCalled()
    }
    expect(files.has(uri)).toBe(false)
    expect(files.get(backup)).toBe(original)
    interceptMove = undefined
    useTemplatesStore.load()
    expect(JSON.parse(readFile(uri)).state.templates).toEqual(workout(currentSets.map(({ id, side }) => ({ id, ...(side && { side }) }))))
    expect(files.has(backup)).toBe(false)
  })

  test('uses the verified canonical file if interrupted after installation', () => {
    const canonical = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const uri = seedFile(SESSIONS, canonical)
    seedFile(SESSIONS, raw(SESSIONS, workout(legacySets, 'Previous')), undefined, 'previous')
    seedFile(SESSIONS, '{"partial":', undefined, 'pending')
    useSessionsStore.load()
    expect(useSessionsStore.getState().sessions[0].title).toBe('Push')
    expect(files.get(uri)).toBe(canonical)
    expect(moves).toHaveLength(0)
  })

  test('restores the live file and state if installing a validated import fails', async () => {
    const existing = raw(EXERCISE_DATA, { Old: { ...repDefaults, loadingDistribution: { Pecs: 25 } } }, WORKOUT_VERSION)
    const uri = seedFile(EXERCISE_DATA, existing)
    useExerciseDataStore.load()
    const live = useExerciseDataStore.getState()
    const imported = raw(EXERCISE_DATA, { New: { loadingDistribution: { 0: 75 } } })
    const source = pick(imported)
    interceptMove = (from) => {
      if (from.endsWith('.pending')) throw new Error('Interrupted install')
    }
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    expect(alertUser.mock.calls).toEqual([[expect.stringContaining('Interrupted install')]])
    expect(files.get(uri)).toBe(existing)
    expect(files.get(source)).toBe(imported)
    expect(useExerciseDataStore.getState()).toBe(live)
    interceptMove = undefined
    await useExerciseDataStore.importBackup(undefined, confirmImport)
    expect(useExerciseDataStore.getState().exerciseData).toEqual({ New: { ...repDefaults, loadingDistribution: { Pecs: 75 } } })
  })

  test('keeps default and per-user files separate across stale loads, writes and imports', async () => {
    const original = raw(SESSIONS, workout(legacySets, 'Default'))
    const defaultUri = seedFile(SESSIONS, original)
    const alice = seedFile(SESSIONS, raw(SESSIONS, workout(legacySets, 'Alice')), 'Alice Example')
    const bob = seedFile(SESSIONS, raw(SESSIONS, workout(legacySets, 'Bob')), 'Bob')
    useSessionsStore.load()
    expect(useSessionsStore.getState().sessions[0].title).toBe('Default')

    useUsersStore.getState().selectUser('Alice Example')
    expect(useSessionsStore.getState().editSession('session', { title: 'Stale write' })).toBe('failure')
    useSessionsStore.load('Alice Example')
    expect(useSessionsStore.getState().sessions[0].title).toBe('Alice')

    const source = pick(raw(SESSIONS, workout(legacySets, 'Alice Import')))
    let finishPicking: TFinishPicking | undefined
    pickDocument = () =>
      new Promise((resolve) => {
        finishPicking = resolve
      })
    const pendingImport = useSessionsStore.importBackup('Alice Example', confirmImport)
    useUsersStore.getState().selectUser('Bob')
    useSessionsStore.load('Bob')
    useSessionsStore.load('Alice Example')
    assert.ok(finishPicking)
    finishPicking({ canceled: false, assets: [{ uri: source, name: 'backup.json' }] })
    await pendingImport

    expect(useSessionsStore.getState().sessions[0].title).toBe('Bob')
    expect(JSON.parse(readFile(alice)).state.sessions[0].title).toBe('Alice Import')
    expect(JSON.parse(readFile(bob)).state.sessions[0].title).toBe('Bob')
    expect(JSON.parse(readFile(defaultUri)).state.sessions[0].title).toBe('Default')

    files.set(alice, raw(SESSIONS, workout([{ id: 'bad', side: 6 }])))
    useUsersStore.getState().selectUser('Alice Example')
    expect(() => useSessionsStore.load('Alice Example')).toThrow(/side value 6/)
    expect(useSessionsStore.getState().sessions).toEqual([])
    expect(JSON.parse(readFile(bob)).state.sessions[0].title).toBe('Bob')
  })

  test('writes to the captured profile after switching profiles during confirmation', async () => {
    const alice = seedFile(SESSIONS, raw(SESSIONS, workout(currentSets, 'Alice'), WORKOUT_VERSION), 'Alice')
    const bobOriginal = raw(SESSIONS, workout(currentSets, 'Bob'), WORKOUT_VERSION)
    const bob = seedFile(SESSIONS, bobOriginal, 'Bob')
    useUsersStore.getState().selectUser('Alice')
    useSessionsStore.load('Alice')
    const backup = raw(SESSIONS, workout(currentSets, 'Restored'), WORKOUT_VERSION)
    const source = pick(backup)

    await useSessionsStore.importBackup('Alice', async () => {
      useUsersStore.getState().selectUser('Bob')
      useSessionsStore.load('Bob')
      return true
    })

    expect(readFile(alice)).toBe(backup)
    expect(readFile(bob)).toBe(bobOriginal)
    expect(useSessionsStore.getState().sessions[0].title).toBe('Bob')
    expect(readFile(source)).toBe(backup)
  })

  for (const stage of ['picker', 'confirmation']) {
    test(`does not recreate files for a profile deleted and reused during the ${stage}`, async () => {
      const username = 'Deleted Profile'
      useUsersStore.getState().selectUser(username)
      seedFile(TEMPLATES, raw(TEMPLATES, workout(legacySets)), username)
      useTemplatesStore.load(username)
      const backup = raw(TEMPLATES, workout(legacySets, 'Imported after deletion'))
      const source = pick(backup)
      const deleteAndRecreateProfile = () => {
        useUsersStore.getState().deleteUser(username)
        expect(Object.hasOwn(useUsersStore.getState()[USERS], username)).toBe(false)
        expect(useUsersStore.getState().addUser(username)).toBe(true)
      }
      if (stage === 'picker') {
        const selectBackup = pickDocument
        pickDocument = () => {
          deleteAndRecreateProfile()
          return selectBackup()
        }
      }

      await useTemplatesStore.importBackup(username, async () => {
        if (stage === 'confirmation') deleteAndRecreateProfile()
        return true
      })

      expect(files.has(path(TEMPLATES, username))).toBe(false)
      expect(readFile(source)).toBe(backup)
      expect(alertUser).not.toHaveBeenCalled()
    })
  }

  test('deletes only the named user’s recognized files, starting with the legacy files', () => {
    useUsersStore.getState().addUser('Sam')
    const targets = WORKOUT_STORES.flatMap((collection) =>
      ['json', 'previous', 'pending'].flatMap((extension) => [
        seedFile(collection, 'document', 'Sam', extension),
        seedCache(collection, 'cache', 'Sam', extension),
      ]),
    )
    const untouched = [
      seedCache(SESSIONS, raw(SESSIONS, []), 'Other-Sam'),
      seedFile(SESSIONS, 'default'),
      seedCache(SESSIONS, 'unrelated', 'Sam', 'txt'),
    ]
    deletions.length = 0
    useUsersStore.getState().deleteUser('Sam')
    expect(targets.every((uri) => !files.has(uri))).toBe(true)
    expect(untouched.every((uri) => files.has(uri))).toBe(true)
    expect(deletions.slice(0, 9).every((uri) => uri.startsWith('/cache/'))).toBe(true)
    expect(Object.hasOwn(useUsersStore.getState().users, 'Sam')).toBe(false)
    expect(relocateLegacyStores().size).toBe(0)
    expect(files.has(path(SESSIONS, 'Sam'))).toBe(false)
  })
})

describe('moving stores out of cache', () => {
  test('starts fresh stores in documents', () => {
    for (const collection of WORKOUT_STORES) stores[collection].load()
    expect(JSON.parse(readFile(path(USERS)))).toEqual({ version: 0, state: { users: {} } })
    expect(JSON.parse(readFile(path(SESSIONS)))).toEqual(envelope(SESSIONS, [], WORKOUT_VERSION))
    expect(JSON.parse(readFile(path(TEMPLATES)))).toEqual(envelope(TEMPLATES, [], WORKOUT_VERSION))
    expect(JSON.parse(readFile(path(EXERCISE_DATA)))).toEqual(envelope(EXERCISE_DATA, {}, WORKOUT_VERSION))
    expect([...files.keys()].every((uri) => uri.startsWith('/documents/dyelry/'))).toBe(true)
  })

  test('relocates the selected profile, inactive profiles, and default files byte for byte before conversion', async () => {
    const index = '{\n  "state" : {"users": { "Alice Example": true, "Bob": false }}, "version" : 0\n}\n'
    files.delete(path(USERS))
    seedCache(USERS, index)
    const examples = [
      [SESSIONS, '\n' + raw(SESSIONS, workout(legacySets, 'Default 🏋')) + '\n'],
      [SESSIONS, raw(SESSIONS, workout(legacySets, 'Alice')), 'Alice Example'],
      [TEMPLATES, raw(TEMPLATES, workout(legacySets, 'Bob')), 'Bob'],
      [EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { loadingDistribution: { 0: 50 } } }), 'Bob'],
    ] as const
    for (const [collection, text, user] of examples) seedCache(collection, text, user)
    seedCache(SESSIONS, 'arbitrary file', 'Unrelated', 'txt')
    seedCache(SESSIONS, 'partial file', 'Interrupted', 'pending')

    useUsersStore.getState().load()
    expect(getActiveUsername(useUsersStore.getState())).toBe('Alice Example')
    expect(files.get(path(USERS))).toBe(index)
    expect(relocateLegacyStores().size).toBe(0)
    for (const [collection, text, user] of examples) {
      expect(files.get(path(collection, user))).toBe(text)
    }
    expect(directories.has('/documents/dyelry/sessions-Unrelated')).toBe(false)
    expect(directories.has('/documents/dyelry/sessions-Interrupted')).toBe(false)
    const copyCount = copies.length
    expect(relocateLegacyStores().size).toBe(0)
    expect(copies).toHaveLength(copyCount)

    new MockDirectory('/cache').delete()
    useUsersStore.getState().load()
    useSessionsStore.load('Alice Example')
    expect(useSessionsStore.getState().sessions[0].title).toBe('Alice')
    useUsersStore.getState().selectUser('Bob')
    useTemplatesStore.load('Bob')
    useExerciseDataStore.load('Bob')
    expect(useTemplatesStore.getState().templates[0].title).toBe('Bob')
    expect(useExerciseDataStore.getState().exerciseData.Press.loadingDistribution).toEqual({ Pecs: 50 })
    await useTemplatesStore.exportBackup('Bob')
    expect(shared[0].uri).toBe(path(TEMPLATES, 'Bob'))
    expect(JSON.parse(sharedText(0)).version).toBe(WORKOUT_VERSION)
  })

  test('uses document current before document previous, and document previous before either cache file', () => {
    const current = raw(SESSIONS, workout(currentSets, 'Document'), WORKOUT_VERSION)
    const live = seedFile(SESSIONS, current)
    const previous = raw(SESSIONS, workout(currentSets, 'Previous'), WORKOUT_VERSION)
    const recovery = seedFile(SESSIONS, previous, undefined, 'previous')
    seedCache(SESSIONS, raw(SESSIONS, workout(currentSets, 'Cache current'), WORKOUT_VERSION))
    seedCache(SESSIONS, raw(SESSIONS, workout(currentSets, 'Cache previous'), WORKOUT_VERSION), undefined, 'previous')
    expect(relocateLegacyStores().size).toBe(0)
    expect(files.get(live)).toBe(current)
    expect(files.get(recovery)).toBe(previous)

    files.set(live, '{malformed')
    expect(() => useSessionsStore.load()).toThrow()
    expect(files.get(live)).toBe('{malformed')
    files.delete(live)
    expect(resolveStoreFile(SESSIONS).uri).toBe(live)
    expect(files.get(live)).toBe(previous)
    expect(files.has(recovery)).toBe(false)
    expect(copies).toHaveLength(0)
  })

  test('copies a cache-only previous file exactly and ignores an interrupted candidate', () => {
    const original = '\n' + raw(TEMPLATES, workout(legacySets, 'Recovered')) + '\n'
    const recovery = seedCache(TEMPLATES, original, 'Inactive Profile', 'previous')
    seedCache(TEMPLATES, 'unverified', 'Inactive Profile', 'pending')
    seedFile(TEMPLATES, 'also unverified', 'Inactive Profile', 'pending')
    expect(relocateLegacyStores().size).toBe(0)
    expect(files.get(path(TEMPLATES, 'Inactive Profile'))).toBe(original)
    expect(files.get(recovery)).toBe(original)
  })

  test('rejects a profile index with invalid JSON syntax', () => {
    const invalid = '{"state":{"users":'
    const uri = seedFile(USERS, invalid)
    expect(() => useUsersStore.getState().load()).toThrow(SyntaxError)
    expect(files.get(uri)).toBe(invalid)
  })

  test('validates the last value for a repeated profile key and retries after an invalid value', () => {
    const invalid = '{"state":{"users":{"Alice":true,"Alice":"invalid"}},"version":0}'
    const userIndex = path(USERS)
    files.delete(userIndex)
    const legacy = seedCache(USERS, invalid)
    expect(() => useUsersStore.getState().load()).toThrow(ZodError)
    expect(useUsersStore.getState().addUser('Bob')).toBe(false)
    expect(alertUser).toHaveBeenCalledTimes(1)
    expect(files.get(legacy)).toBe(invalid)
    expect(files.has(userIndex)).toBe(false)

    const valid = '{"state":{"users":{"Alice":"discarded","Alice":true,"Bob":false}},"version":0}\n'
    files.set(legacy, valid)
    useUsersStore.getState().load()
    expect(useUsersStore.getState()[USERS]).toEqual({ Alice: true, Bob: false })
    expect(getActiveUsername(useUsersStore.getState())).toBe('Alice')
    expect(files.get(userIndex)).toBe(valid)
  })

  test('blocks edits and export on malformed legacy data until a validated backup replaces it', async () => {
    const invalid = raw(SESSIONS, workout([{ id: 'bad', side: 5 }]))
    const legacy = seedCache(SESSIONS, invalid)
    const recovery = seedCache(SESSIONS, raw(SESSIONS, workout(legacySets)), undefined, 'previous')
    expect(relocateLegacyStores().get(SESSIONS)).toContain('Unknown side value 5')
    expect(() => useSessionsStore.load()).toThrow('Unknown side value 5')
    useSessionsStore.getState().clearSessions()
    await useSessionsStore.exportBackup()
    expect(alertUser).toHaveBeenCalledTimes(2)
    expect(shared).toHaveLength(0)
    expect(files.has(path(SESSIONS))).toBe(false)

    pick(raw(SESSIONS, workout(legacySets, 'Backup')))
    await useSessionsStore.importBackup(undefined, confirmImport)
    expect(useSessionsStore.getState().sessions[0].title).toBe('Backup')
    expect(files.get(legacy)).toBe(invalid)
    expect(files.has(recovery)).toBe(true)
    await useSessionsStore.exportBackup()
    expect(shared[0].uri).toBe(path(SESSIONS))
  })

  test('preserves the source on a partial copy and publishes once when reads and a write retry together', async () => {
    const original = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const legacy = seedCache(SESSIONS, original)
    const document = path(SESSIONS)
    interceptCopy = (uri) => files.set(uri, original.slice(0, -1) + ' ')
    expect(() => useSessionsStore.load()).toThrow('Could not verify relocated file')
    useSessionsStore.getState().clearSessions()
    expect(files.get(legacy)).toBe(original)
    expect(files.has(document)).toBe(false)
    expect(files.has(path(SESSIONS, undefined, 'pending'))).toBe(true)

    interceptCopy = undefined
    interceptMove = (source, target) => {
      if (source.endsWith('.pending') && target === document) throw new Error('Interrupted publication')
    }
    expect(() => useSessionsStore.load()).toThrow('Interrupted publication')
    expect(files.get(legacy)).toBe(original)
    expect(files.has(document)).toBe(false)

    interceptMove = undefined
    copies.length = 0
    await Promise.all([
      Promise.resolve().then(() => useSessionsStore.load()),
      Promise.resolve().then(() => useSessionsStore.getState().editSession('session', { title: 'Newer' })),
      Promise.resolve().then(() => useSessionsStore.exportBackup()),
    ])
    expect(copies).toHaveLength(1)
    expect(files.get(legacy)).toBe(original)
    expect(JSON.parse(readFile(document)).state.sessions[0].title).toBe('Newer')
    expect(shared[0].text).toBe(files.get(document))
  })

  test('rolls back files removed before an error partway through deletion, then retries', () => {
    const user = 'Sam'
    useUsersStore.getState().addUser(user)
    const index = files.get(path(USERS))
    const older = seedCache(SESSIONS, raw(SESSIONS, workout(legacySets, 'Legacy')), user)
    const current = seedFile(SESSIONS, raw(SESSIONS, workout(currentSets), WORKOUT_VERSION), user)
    const later = seedFile(TEMPLATES, raw(TEMPLATES, [], WORKOUT_VERSION), user)
    const originals = [older, current, later].map((uri) => [uri, files.get(uri)] as const)
    interceptDelete = (uri) => {
      if (uri !== later) return
      expect(files.has(older)).toBe(false)
      expect(files.has(current)).toBe(false)
      throw new Error('Could not delete the template file')
    }
    useUsersStore.getState().deleteUser(user)
    expect(alertUser).toHaveBeenCalledTimes(1)
    expect(files.get(path(USERS))).toBe(index)
    expect(useUsersStore.getState().users).toEqual({ Sam: false })
    for (const [uri, text] of originals) expect(files.get(uri)).toBe(text)

    interceptDelete = undefined
    useUsersStore.getState().deleteUser(user)
    expect(originals.every(([uri]) => !files.has(uri))).toBe(true)
    expect(useUsersStore.getState().users).toEqual({})
  })

  test('preserves the workout files if the new profile index cannot be staged', () => {
    useUsersStore.getState().addUser('Sam')
    const legacy = seedCache(SESSIONS, raw(SESSIONS, []), 'Sam')
    const document = seedFile(SESSIONS, raw(SESSIONS, [], WORKOUT_VERSION), 'Sam')
    failAfterWriting = true
    useUsersStore.getState().deleteUser('Sam')
    expect(alertUser).toHaveBeenCalledTimes(1)
    expect(files.has(legacy)).toBe(true)
    expect(files.has(document)).toBe(true)
    expect(JSON.parse(readFile(path(USERS))).state.users).toEqual({ Sam: false })
  })

  test('recovers both storage locations if the staged profile index cannot be published', () => {
    const user = 'Sam Example'
    useUsersStore.getState().selectUser(user)
    const index = files.get(path(USERS))
    const legacyText = raw(SESSIONS, workout(legacySets, 'Legacy copy')) + '\n'
    const documentText = raw(SESSIONS, workout(currentSets, 'Newer document'), WORKOUT_VERSION)
    const legacy = seedCache(SESSIONS, legacyText, user)
    const document = seedFile(SESSIONS, documentText, user)
    let attemptedPublication = false
    interceptMove = (source, destination) => {
      if (source !== path(USERS, undefined, 'pending') || destination !== path(USERS)) return
      attemptedPublication = true
      expect(files.has(legacy)).toBe(false)
      expect(files.has(document)).toBe(false)
      throw new Error('Could not publish users.pending')
    }

    useUsersStore.getState().deleteUser(user)
    expect(attemptedPublication).toBe(true)
    expect(alertUser.mock.calls[0][0]).toContain('Could not publish users.pending')
    expect(files.get(path(USERS))).toBe(index)
    expect(getActiveUsername(useUsersStore.getState())).toBe(user)
    expect(files.get(legacy)).toBe(legacyText)
    expect(files.get(document)).toBe(documentText)
    expect([...files.keys()].some((uri) => uri.includes('/profile-deletion/'))).toBe(false)
  })

  test('recovers the profile on load when publication and immediate rollback were both interrupted', () => {
    const user = 'Sam'
    useUsersStore.getState().selectUser(user)
    const index = files.get(path(USERS))
    const legacyText = raw(TEMPLATES, workout(legacySets, 'Cache-only recovery')) + '\n'
    const documentText = raw(SESSIONS, workout(currentSets), WORKOUT_VERSION)
    const legacy = seedCache(TEMPLATES, legacyText, user, 'previous')
    const document = seedFile(SESSIONS, documentText, user)
    interceptMove = (source, destination) => {
      if (destination === path(USERS)) throw new Error(`Interrupted index move from ${source}`)
    }
    {
      using warning = spyOn(console, 'warn').mockImplementation(() => {})
      useUsersStore.getState().deleteUser(user)
      expect(warning).toHaveBeenCalledWith('Profile deletion recovery will retry', expect.any(Error))
    }
    expect(files.get(path(USERS, undefined, 'previous'))).toBe(index)
    expect(files.has(legacy)).toBe(false)
    expect(files.has(document)).toBe(false)
    expect(() => resolveStoreFile(getWorkoutStoreKey(TEMPLATES, user))).toThrow('Interrupted index move')

    new MockDirectory('/cache').delete()
    interceptMove = undefined
    interceptCopy = (uri) => {
      if (uri !== legacy) return
      files.set(uri, 'Incomplete restore')
      throw new Error('Interrupted restore')
    }
    expect(() => useUsersStore.getState().load()).toThrow('Interrupted restore')
    expect(files.get(path(USERS))).toBe(index)

    interceptCopy = undefined
    useUsersStore.getState().load()
    expect(getActiveUsername(useUsersStore.getState())).toBe(user)
    expect(files.get(legacy)).toBe(legacyText)
    expect(files.get(document)).toBe(documentText)
    expect([...files.keys()].some((uri) => uri.includes('/profile-deletion/'))).toBe(false)
    useUsersStore.getState().deleteUser(user)
    expect(useUsersStore.getState().users).toEqual({})
    expect(files.has(legacy)).toBe(false)
    expect(files.has(document)).toBe(false)
  })

  test('finishes cleanup after the index committed without recovering any deleted files', () => {
    const user = 'Sam'
    useUsersStore.getState().selectUser(user)
    const legacy = seedCache(SESSIONS, raw(SESSIONS, []), user)
    const document = seedFile(SESSIONS, raw(SESSIONS, workout(currentSets), WORKOUT_VERSION), user)
    interceptDelete = (uri) => {
      if (uri.endsWith('/profile-deletion')) throw new Error('Interrupted cleanup')
    }
    {
      using warning = spyOn(console, 'warn').mockImplementation(() => {})
      useUsersStore.getState().deleteUser(user)
      expect(warning).toHaveBeenCalledWith('Profile deletion recovery will retry', expect.any(Error))
    }
    expect(useUsersStore.getState().users).toEqual({})
    expect(files.has(legacy)).toBe(false)
    expect(files.has(document)).toBe(false)
    expect([...files.keys()].some((uri) => uri.includes('/profile-deletion/'))).toBe(true)
    expect(() => useUsersStore.getState().load()).toThrow('Interrupted cleanup')

    interceptDelete = undefined
    useUsersStore.getState().load()
    expect(relocateLegacyStores().size).toBe(0)
    expect(files.has(legacy)).toBe(false)
    expect(files.has(document)).toBe(false)
    expect(useUsersStore.getState().users).toEqual({})
    expect([...files.keys()].some((uri) => uri.includes('/profile-deletion/'))).toBe(false)
  })

  test('keeps shared legacy keys until the last profile using them is deleted', () => {
    useUsersStore.getState().addUser('Sam Test')
    useUsersStore.getState().addUser('Sam_Test')
    const document = seedFile(SESSIONS, raw(SESSIONS, [], WORKOUT_VERSION), 'Sam Test')
    const legacy = seedCache(SESSIONS, raw(SESSIONS, []), 'Sam_Test')
    useUsersStore.getState().deleteUser('Sam Test')
    expect(files.has(document)).toBe(true)
    expect(files.has(legacy)).toBe(true)
    useUsersStore.getState().deleteUser('Sam_Test')
    expect(files.has(document)).toBe(false)
    expect(files.has(legacy)).toBe(false)
  })
})

test('weekly totals assign left and right sets separately and unsided sets to both', () => {
  seedFile(SESSIONS, raw(SESSIONS, workout(legacySets.slice(0, 3))))
  seedFile(EXERCISE_DATA, raw(EXERCISE_DATA, { Press: { bodyWeightRate: 50, loadingDistribution: { 0: 100, 18: 50 } } }))
  useSessionsStore.load()
  useExerciseDataStore.load()
  const stats = getWeeklyStats(useSessionsStore.getState().sessions, useExerciseDataStore.getState().exerciseData, new Date('2026-12-06'))
  expect(stats).toEqual([
    { muscle: 'Pecs', sets: 3, volume: [25, 20], tension: [22.5, null], exposure: [225, null] },
    { muscle: 'Calves', sets: 3, volume: [12.5, 10], tension: [11.25, null], exposure: [112.5, null] },
  ])
})

test('weekly totals handle unavailable metrics and distinguish a zero rate from a missing rate', () => {
  seedFile(
    SESSIONS,
    raw(
      SESSIONS,
      workout([
        { id: 'valid', start, end, weight: 20, reps: 2, side: 0 },
        { id: 'missing-weight', weight: null, reps: 5, side: 1 },
        { id: 'missing-reps', weight: 50, reps: null },
      ]),
    ),
  )
  useSessionsStore.load()
  const sessions = useSessionsStore.getState().sessions
  const now = new Date('2026-12-06')
  for (const [bodyWeightRate, expectedLeft] of [
    [undefined, 40],
    [null, 40],
    [0, 0],
  ] as const) {
    const stats = getWeeklyStats(sessions, { Press: { ...repDefaults, bodyWeightRate, loadingDistribution: { Pecs: 100, Calves: null } } }, now)
    expect(stats).toEqual([
      { muscle: 'Pecs', sets: 3, volume: [expectedLeft, 0], tension: [22.5, null], exposure: [bodyWeightRate === 0 ? 0 : 450, null] },
      { muscle: 'Calves', sets: 3, volume: [0, 0], tension: [0, null], exposure: [0, null] },
    ])
  }
})

describe('weekly targets in the profile index', () => {
  const state = useUsersStore.getState
  const first = { Pecs: { sets: [0, 4] as [number, number] } }
  test('isolates edits across reload, sign-out, switching, failed deletion and name reuse', () => {
    files.set(path(USERS), JSON.stringify({ version: 0, state: { users: { Alice: true, Bob: false } } }))
    const workoutFile = seedFile(SESSIONS, raw(SESSIONS, [], WORKOUT_VERSION), 'Alice')
    const bytes = files.get(workoutFile)
    state().load()
    const blank = state().targets
    assert(blank)
    expect(blank).toEqual({})
    expect(state().saveTargets('Alice', blank, first)).toBe(true)
    expect(files.get(workoutFile)).toBe(bytes)
    expect(state().saveTargets('Alice', state().targets!, {})).toBe(true)
    state().load()
    expect(state().targets).toEqual({})
    expect(state().saveTargets('Alice', state().targets!, first)).toBe(true)
    state().signOut()
    expect(state().targets).toBeNull()
    state().selectUser('Bob')
    expect(state().targets).toEqual({})
    expect(state().saveTargets('Alice', blank, first)).toBe(false)
    expect(state().saveTargets('Bob', state().targets!, { Pecs: { sets: [1, 1] } })).toBe(true)
    state().selectUser('Alice')
    state().load()
    expect(state().targets).toEqual(first)
    const original = state().targets!
    failAfterWriting = true
    expect(state().saveTargets('Alice', original, {})).toBe(false)
    expect(state().targets).toBe(original)
    failAfterWriting = false
    interceptDelete = (uri) => {
      if (uri === workoutFile) throw new Error('Blocked')
    }
    state().deleteUser('Alice')
    interceptDelete = undefined
    state().load()
    expect(state().targets).toEqual(first)
    state().deleteUser('Alice')
    state().addUser('Alice')
    state().selectUser('Alice')
    expect(state().targets).toEqual({})
    expect(state().saveTargets('Alice', original, first)).toBe(false)
    state().selectUser('Bob')
    expect(state().targets).toEqual({ Pecs: { sets: [1, 1] } })
  })
  test('keeps unreadable preferences during profile changes', () => {
    const weeklyTargets = { 'profile:Alice': { Pecs: { sets: [5, 2] } } }
    files.set(path(USERS), JSON.stringify({ version: 0, state: { users: { Alice: true, Bob: false }, weeklyTargets } }))
    state().load()
    expect(getActiveUsername(state())).toBe('Alice')
    expect(state().targets).toBeNull()
    state().selectUser('Bob')
    expect(state().saveTargets('Bob', state().targets!, first)).toBe(true)
    expect(JSON.parse(files.get(path(USERS))!).state.weeklyTargets).toMatchObject(weeklyTargets)
  })
})

describe('bodyweight conversion', () => {
  const setup = async (amount = 10) => {
    const { previewConversion } = await import('@/store/persistent-store/convert-loads')
    const a = seedFile(
      SESSIONS,
      raw(
        SESSIONS,
        [{ id: 's', exercises: [{ id: 'e', title: 'Dip', sets: [{ id: 'm', bodyLoad: { kind: 'assisted', body: 80, amount } }] }] }],
        WORKOUT_VERSION,
      ),
    )
    const b = seedFile(
      EXERCISE_DATA,
      raw(EXERCISE_DATA, { Dip: { bodyWeightRate: 65, tensionPercentage: 75, loadingDistribution: { Pecs: 50 } } }, WORKOUT_VERSION),
    )
    useSessionsStore.load()
    useExerciseDataStore.load()
    return { a, b, preview: previewConversion('Dip', {}) }
  }
  test('cancel and stale confirmations cannot convert data', async () => {
    const { preview } = await setup()
    expect(preview).toMatchObject({ count: 1, affected: 1, example: 42 })
    useSessionsStore.getState().editSession('s', { title: 'Later' })
    expect(preview.confirm()).toBe(false)
    expect(useExerciseDataStore.getState().exerciseData.Dip.bodyWeightRate).toBe(65)
  })
  test('preview identifies signed weights before their reporting behavior changes', async () => {
    const { preview } = await setup(55)
    expect(preview.excluded).toMatchObject([{ sessionID: 's', exerciseID: 'e', setID: 'm', kg: -3 }])
    expect(preview.confirm()).toBe(true)
    expect(useSessionsStore.getState().sessions[0].exercises?.[0].sets).toEqual([{ id: 'm', weight: -3 }])
  })
  test('confirmed conversion survives export and reload', async () => {
    const { preview } = await setup()
    expect(preview.confirm()).toBe(true)
    expect(preview.confirm()).toBe(false)
    useExerciseDataStore.load()
    useSessionsStore.load()
    expect(useSessionsStore.getState().sessions[0].exercises?.[0].sets).toEqual([{ id: 'm', weight: 42 }])
    expect(useExerciseDataStore.getState().exerciseData.Dip).toEqual({ tensionPercentage: 75, loadingDistribution: { Pecs: 50 } })
    await useSessionsStore.exportBackup()
    expect(sharedText(0)).not.toContain('bodyLoad')
  })
  for (const key of [SESSIONS, EXERCISE_DATA] as const) {
    test('restores both originals after interrupted ' + key + ' publication and recovery', async () => {
      const { a, b, preview } = await setup()
      const originals = [readFile(a), readFile(b)]
      interceptMove = (from, to) => {
        if ((to === path(key) && from.endsWith('.pending')) || from.endsWith('.previous')) throw Error('Interrupted')
      }
      expect(() => preview.confirm()).toThrow()
      interceptMove = undefined
      useExerciseDataStore.load()
      useSessionsStore.load()
      expect([readFile(a), readFile(b)]).toEqual(originals)
    })
  }
})
