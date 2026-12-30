import { beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import type { DocumentPickerAsset } from 'expo-document-picker'
import type { DirectoryCreateOptions } from 'expo-file-system'
import assert from 'node:assert/strict'

import { getWeeklyStats } from '@/app/progress/report/workload'
import { TrackingModes } from '@/shared/constants'
import { setFormSchema } from '@/shared/schemas'
import type { ISetProps } from '@/shared/types'
import { EXERCISE_DATA, SESSIONS, TEMPLATES, USERS, WORKOUT_STORES, getWorkoutStoreKey } from '@/store/keys'
import type { TWorkoutStore } from '@/store/keys'
import type { TTargets } from '@/store/weekly-targets'
import { decodeWorkout, WORKOUT_VERSION } from '@/store/workout-json'

type TCollection = TWorkoutStore | typeof USERS
type TPathPart = string | MockDirectory | MockFile
type TPickResult = { canceled: true } | { canceled: false; assets: Pick<DocumentPickerAsset, 'uri' | 'name'>[] }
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

mock.module('expo', () => ({ uuid: { v4: () => crypto.randomUUID() } }))
mock.module('expo-localization', () => ({ getLocales: () => [{ languageTag: 'ru-RU' }] }))
mock.module('expo-file-system', () => ({
  File: MockFile,
  Directory: MockDirectory,
  Paths: { cache: new MockDirectory('/cache'), document: new MockDirectory('/documents') },
}))
mock.module('expo-document-picker', () => ({ getDocumentAsync: () => pickDocument() }))
mock.module('expo-sharing', () => ({ shareAsync: async (uri: string) => shared.push({ uri, text: files.get(uri) }) }))

globalThis.alert = alertUser

const { useExerciseDataStore } = await import('@/store/exercise-data-store')
const { useSessionsStore } = await import('@/store/sessions-store')
const { useTemplatesStore } = await import('@/store/templates-store')
const { getActiveUsername, useUsersStore } = await import('@/store/users-store')
const { replaceStoreFile, resolveStoreFile } = await import('@/store/store-files')

const { pickBackup, shareBackup } = await import('@/store/file-system')
const { restore, currentEntries, clearCollection } = await import('@/store/restore')
const { decodeBackup, encodeBackup, defaultSelection, collections, erasesData } = await import('@/store/backup')
const { attemptAsync } = await import('@/shared/attempt')

const importBackup = async (id = owner, confirm: (filename: string) => Promise<boolean>) => {
  const outcome = await attemptAsync(async () => {
    const preview = await pickBackup(id)
    if (!preview) return
    const selection = defaultSelection(preview.entries)
    if (!selection.length) {
      const invalid = Object.values(preview.entries)[0]
      throw Error(invalid?.status === 'invalid' ? invalid.reason : 'Empty')
    }
    if (await confirm(preview.filename)) restore(id, preview.entries, selection)
  })
  if (!outcome.ok) alert(String(outcome.error))
}
const exportBackup = async (collection: TWorkoutStore) => {
  const entries = currentEntries(owner)
  if (entries[collection]?.status === 'valid') await shareBackup(owner, entries, [collection])
}
const exportedCollection = (i: number) => Object.values(JSON.parse(sharedText(i)).collections)[0]
const stores = { [SESSIONS]: useSessionsStore, [TEMPLATES]: useTemplatesStore, [EXERCISE_DATA]: useExerciseDataStore }
const start: ISerializedDate = { revivingType: 'data', value: '2026-12-05T06:15:00.000Z' }
const end: ISerializedDate = { revivingType: 'data', value: '2026-12-05T06:15:30.000Z' }
const repDefaults = { trackingMode: TrackingModes.Reps, tensionPercentage: 75 }
const envelope = (collection: TWorkoutStore, data: unknown, version = 0) => ({ version, state: { [collection]: data } })
const raw = (collection: TWorkoutStore, data: unknown, version = 0) => JSON.stringify(envelope(collection, data, version))
const owner = crypto.randomUUID()
const other = crypto.randomUUID()
const index = {
  version: 1,
  profiles: [
    { id: owner, name: 'Alex B' },
    { id: other, name: 'Alex_B' },
  ],
  activeId: owner,
}
const path = (collection: TCollection, user?: string, extension = 'json', root = '/documents/dyelry') => {
  const key = collection === USERS ? USERS : getWorkoutStoreKey(collection, user ?? owner)
  return `${root}/profiles/${key}.${extension}`
}
const seedFile = (collection: TCollection, text: string, user?: string, extension?: string, root?: string) => {
  const uri = path(collection, user, extension, root)
  directories.add(uri.slice(0, uri.lastIndexOf('/')))
  files.set(uri, text)
  return uri
}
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
  seedFile(USERS, JSON.stringify(index))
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
      const username = owner
      const original = raw(collection, workout([], 'Active'), WORKOUT_VERSION)
      const inactive = raw(collection, workout([], 'Inactive'), WORKOUT_VERSION)
      const other = raw(otherCollection, workout([], 'Other collection'), WORKOUT_VERSION)
      const uri = seedFile(collection, original, username)
      const inactiveUri = seedFile(collection, inactive, other)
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
    await exportBackup(EXERCISE_DATA)
    expect(moves).toHaveLength(moveCount)
    expect(useExerciseDataStore.getState().exerciseData).toEqual(migratedExerciseData)
    expect(exportedCollection(0)).toEqual(envelope(EXERCISE_DATA, migratedExerciseData, WORKOUT_VERSION))
    expect(readFile(sessions)).toBe(otherCollection)
  })

  test.each([0, 1] as const)('imports a version %s Exercise Data backup without changing the source', async (version) => {
    const original = exerciseDataBackup(version)
    const source = pick(JSON.stringify(original))
    await importBackup(undefined, confirmImport)
    useExerciseDataStore.load()
    await exportBackup(EXERCISE_DATA)
    expect(useExerciseDataStore.getState().exerciseData).toEqual(migratedExerciseData)
    expect(exportedCollection(0)).toEqual(envelope(EXERCISE_DATA, migratedExerciseData, WORKOUT_VERSION))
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
        await exportBackup(collection)
        expect(exportedCollection(0)).toEqual(envelope(collection, workout(structure), WORKOUT_VERSION))
        return
      }
      expect(workouts[0].exercises?.[0].sets).toEqual(current)
      await exportBackup(collection)
      expect(exportedCollection(0)).toEqual(envelope(collection, workout(current), WORKOUT_VERSION))

      pick(sharedText(0))
      await importBackup(undefined, confirmImport)
      const editedWeight = setFormSchema.parse({ weight: null, reps: '3', side: 'Left', feels: 'LikeNothing', comment: 'edited' })
      const editedReps = setFormSchema.parse({ weight: '0', reps: null, side: 'Right', feels: 'Easy', comment: 'edited' })
      expect(editedWeight).toMatchObject({ weight: null, reps: 3 })
      expect(editedReps).toMatchObject({ weight: 0, reps: null })
      store.getState().editSet('session', 'press', 'weight', editedWeight)
      store.getState().editSet('session', 'press', 'reps', editedReps)
      await exportBackup(collection)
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
      expect(exportedCollection(1)).toEqual(JSON.parse(readFile(uri)))
    })
  }

  test('retains old null muscle percentages and body-weight rates through import, export and saves', async () => {
    // The old percentage guard accepted negative infinity, and the old rate editor saved truthy numbers.
    const legacy = { Press: { loadingDistribution: { 0: Number('-Infinity'), 18: 50 }, bodyWeightRate: Number('1e309') } }
    const current = { Press: { ...repDefaults, loadingDistribution: { Pecs: null, Calves: 50 }, bodyWeightRate: null } }
    pick(raw(EXERCISE_DATA, legacy))
    await importBackup(undefined, confirmImport)
    expect(useExerciseDataStore.getState().exerciseData).toEqual(current)
    await exportBackup(EXERCISE_DATA)
    expect(exportedCollection(0)).toEqual(envelope(EXERCISE_DATA, current, WORKOUT_VERSION))

    pick(sharedText(0))
    await importBackup(undefined, confirmImport)
    useExerciseDataStore.getState().editExerciseData('Press', { unilateral: true })
    await exportBackup(EXERCISE_DATA)
    expect(exportedCollection(1)).toEqual(envelope(EXERCISE_DATA, { Press: { ...current.Press, unilateral: true } }, WORKOUT_VERSION))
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
    await importBackup(undefined, confirmImport)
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
      stores[collection].load()
      await exportBackup(collection)
      expect(exportedCollection(0)).toEqual(envelope(collection, collectionValue, WORKOUT_VERSION))
      expect(JSON.parse(readFile(uri))).toEqual(exportedCollection(0))
    })

    test(`round trips legacy and current ${collection} through the picker and sharing paths`, async () => {
      const legacy = collection === EXERCISE_DATA ? { Press: { loadingDistribution: { 0: 50 } } } : workout(legacySets)
      const current =
        collection === EXERCISE_DATA
          ? { Press: { ...repDefaults, loadingDistribution: { Pecs: 50 } } }
          : workout(collection === SESSIONS ? currentSets : currentSets.map(({ id, side }) => ({ id, ...(side && { side }) })))
      const source = pick(raw(collection, legacy))
      await importBackup(undefined, confirmImport)
      await exportBackup(collection)
      expect(exportedCollection(0)).toEqual(envelope(collection, current, WORKOUT_VERSION))
      expect(files.get(source)).toBe(raw(collection, legacy))
      const exported = sharedText(0)
      pick(exported)
      await importBackup(undefined, confirmImport)
      await exportBackup(collection)
      expect(exportedCollection(1)).toEqual(exportedCollection(0))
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
    await importBackup(undefined, confirm)
    expect(confirm).not.toHaveBeenCalled()

    const backup = raw(SESSIONS, workout(currentSets, 'Restored'), WORKOUT_VERSION)
    const source = pick(backup)
    await importBackup(undefined, confirm)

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

    await importBackup(undefined, confirm)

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

    await importBackup(undefined, confirm)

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
    const pending = importBackup(undefined, () => {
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
      await importBackup(undefined, confirm)
      expect(confirm).not.toHaveBeenCalled()
      expect(alertUser.mock.calls[0][0]).toBeTruthy()
      expect(files.get(source)).toBe(invalid)
      expect(files.get(key)).toBe(valid)
      expect(store.getState()).toBe(live)

      files.set(key, invalid)
      expect(() => store.load()).toThrow(reason)
      if (collection === EXERCISE_DATA) stores[collection].getState().clearExerciseData()
      else stores[collection].getState().clearSessions()
      expect(store.getState()).toBe(live)
      await exportBackup(collection)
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
    await importBackup(undefined, confirmImport)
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
        () => replaceStoreFile(getWorkoutStoreKey(SESSIONS, owner), raw(SESSIONS, [], WORKOUT_VERSION)),
        (error) => error === publishError,
      )
      expect(order).toEqual([`${uri} -> ${previous}`, `${staged} -> ${uri}`, `${previous} -> ${uri}`, 'warn'])
      expect(warning).toHaveBeenCalledTimes(1)
      expect(warning.mock.calls[0][1]).toBe(rollbackError)
      expect(files.has(uri)).toBe(false)
      expect(readFile(previous)).toBe(existing)
    }

    interceptMove = undefined
    expect(resolveStoreFile(getWorkoutStoreKey(SESSIONS, owner)).textSync()).toBe(existing)
    expect(readFile(previous)).toBe(existing)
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
    replaceStoreFile(getWorkoutStoreKey(SESSIONS, owner), replacement)
    expect(warning).toHaveBeenCalledTimes(1)
    expect(warning.mock.calls[0][1]).toBe(cleanupError)
    expect(readFile(previous)).toBe(existing)
    expect(resolveStoreFile(getWorkoutStoreKey(SESSIONS, owner)).textSync()).toBe(replacement)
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
    await importBackup(undefined, confirmImport)
    expect(alertUser.mock.calls).toEqual([[expect.stringContaining('Interrupted install')]])
    expect(files.get(uri)).toBe(existing)
    expect(files.get(source)).toBe(imported)
    expect(useExerciseDataStore.getState()).toBe(live)
    interceptMove = undefined
    await importBackup(undefined, confirmImport)
    expect(useExerciseDataStore.getState().exerciseData).toEqual({ New: { ...repDefaults, loadingDistribution: { Pecs: 75 } } })
  })
})

describe('isolated profiles', () => {
  const state = useUsersStore.getState
  test('ignores old storage and unregistered profiles without touching their bytes', () => {
    files.delete(path(USERS))
    files.set('/documents/dyelry/users/users.json', 'old')
    files.set('/cache/users/users.json', 'old')
    seedFile(SESSIONS, 'orphan')
    state().load()
    expect(state().profiles).toEqual([])
    expect(getActiveUsername(state())).toBeUndefined()
    expect([...files.values()].slice(0, 3)).toEqual(['old', 'old', 'orphan'])
    expect(() => resolveStoreFile('../sessions')).toThrow()
    expect(() => resolveStoreFile(owner + '/../sessions')).toThrow()
  })
  test('rejects broken or inconsistent indexes and blocks overwrites', () => {
    for (const text of [
      '{',
      JSON.stringify({ ...index, activeId: crypto.randomUUID() }),
      JSON.stringify({ ...index, profiles: [...index.profiles, index.profiles[0]] }),
    ]) {
      seedFile(USERS, text)
      expect(() => state().load()).toThrow()
      expect(state().addUser('Third')).toBe(false)
      expect(readFile(path(USERS))).toBe(text)
    }
  })
  test('persists targets separately and guards stale edits across sign out and name reuse', () => {
    const original = state().targets!
    const before = readFile(path(USERS))
    expect(state().saveTargets(owner, original, { Pecs: { sets: [1, 3] } })).toBe(true)
    expect(state().saveTargets(owner, original, {})).toBe(false)
    expect(readFile(path(USERS))).toBe(before)
    state().selectUser(other)
    expect(state().targets).toEqual({})
    expect(state().saveTargets(owner, state().targets!, {})).toBe(false)
    state().signOut()
    state().load()
    expect(state().activeId).toBeNull()
    state().selectUser(owner)
    expect(state().targets).toEqual({ Pecs: { sets: [1, 3] } })
    state().deleteUser(owner)
    state().addUser('Alex B')
    const replacement = state().profiles.find((p) => p.name === 'Alex B')!
    expect(replacement.id).not.toBe(owner)
    state().selectUser(replacement.id)
    expect(state().targets).toEqual({})
  })
  test('preserves damaged preferences while another profile works', () => {
    const file = '/documents/dyelry/profiles/' + owner + '/preferences.json'
    files.set(file, 'bad')
    state().load()
    expect(state().targets).toBeNull()
    state().selectUser(other)
    expect(state().targets).toEqual({})
    expect(readFile(file)).toBe('bad')
  })
  test('rolls interrupted deletion back before loading the index', () => {
    const uri = seedFile(SESSIONS, 'damaged')
    const second = seedFile(SESSIONS, 'other', other)
    interceptMove = (_from, to) => {
      if (to === path(USERS)) throw Error('interruption')
    }
    using warn = spyOn(console, 'warn').mockImplementation(() => {})
    state().deleteUser(owner)
    interceptMove = undefined
    state().load()
    expect(state().activeId).toBe(owner)
    expect(readFile(uri)).toBe('damaged')
    state().deleteUser(owner)
    expect(files.has(uri)).toBe(false)
    expect(readFile(second)).toBe('other')
    expect(warn).toHaveBeenCalled()
  })
  test('prevents stale workout writes and never redirects pending imports', async () => {
    const uri = seedFile(SESSIONS, raw(SESSIONS, workout(currentSets), WORKOUT_VERSION))
    useSessionsStore.load()
    pick(raw(SESSIONS, []))
    await importBackup(owner, async () => {
      state().selectUser(other)
      expect(useSessionsStore.getState().editSession('session', { title: 'stale' })).toBe('failure')
      useSessionsStore.load()
      return true
    })
    expect(readFile(uri)).toContain('Push')
    state().selectUser(owner)
    await importBackup(owner, async () => {
      state().deleteUser(owner)
      state().addUser('Alex B')
      state().selectUser(state().profiles.find((p) => p.name === 'Alex B')!.id)
      return true
    })
    expect(files.has(uri)).toBe(false)
    expect(files.has(path(SESSIONS, state().activeId!))).toBe(false)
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

describe('bodyweight conversion', () => {
  const setup = async (amount = 10) => {
    const { previewConversion } = await import('@/store/convert-loads')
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
    await exportBackup(SESSIONS)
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

describe('shared settings', () => {
  test('uses device defaults, persists explicit false and keeps last good values on failure', async () => {
    const { reloadSettings, updateSettings, useAppSettings } = await import('@/store/app-settings')
    reloadSettings()
    expect(useAppSettings.getState().settings).toMatchObject({ language: 'ru-RU', appearance: 'system', prefillNewSets: true })
    updateSettings({ prefillNewSets: false })
    useUsersStore.getState().signOut()
    updateSettings({ language: 'en-US' })
    failAfterWriting = true
    expect(() => updateSettings({ appearance: 'dark' })).toThrow()
    expect(useAppSettings.getState().settings.appearance).toBe('system')
    failAfterWriting = false
    updateSettings({ appearance: 'dark' })
    reloadSettings()
    expect(useAppSettings.getState().settings).toEqual({ version: 1, language: 'en-US', appearance: 'dark', prefillNewSets: false })
  })
  test('blocks overwriting invalid settings', async () => {
    const { reloadSettings, updateSettings, useAppSettings } = await import('@/store/app-settings')
    const path = '/documents/dyelry/settings.json'
    files.set(path, 'damaged')
    reloadSettings()
    expect(useAppSettings.getState().failed).toBe(true)
    expect(() => updateSettings({ appearance: 'dark' })).toThrow()
    expect(readFile(path)).toBe('damaged')
  })
})

describe('portable backups', () => {
  const preferences: { version: number; weeklyTargets: TTargets } = {
    version: 1,
    weeklyTargets: { Pecs: { sets: [4, 9], volume: [0, 450], tension: [3, 4] }, Hams: { sets: [1, 7] } },
  }
  const settings = { version: 1, appearance: 'dark', language: 'ru-RU', prefillNewSets: false }
  const backup = {
    format: 'DYELry',
    version: 1,
    exportedAt: new Date().toISOString(),
    collections: {
      sessions: envelope(SESSIONS, workout(currentSets), 3),
      templates: envelope(TEMPLATES, [], 3),
      exerciseData: envelope(EXERCISE_DATA, {}, 3),
      preferences,
      settings,
    },
  }
  const decode = (data: unknown) => decodeBackup(JSON.stringify(data))
  test('accepts individual workout files without treating broken portable backups as standalone files', () => {
    for (const key of WORKOUT_STORES) {
      const entry = backup.collections[key]
      const { entries } = decode(entry)
      expect(defaultSelection(entries)).toEqual([key])
      expect(entries[key]).toEqual(decode(backup).entries[key])
    }
    const single = backup.collections.sessions
    expect(() => decode({ ...single, version: WORKOUT_VERSION + 1 })).toThrow()
    expect(() => decode({ ...single, state: { ...single.state, templates: [] } })).toThrow()
    expect(() => decode({ ...single, format: 'DYELry' })).toThrow()
    expect(() => decode({ ...single, collections: {} })).toThrow()
  })

  test('exports one portable document for all or any subset, without device identity', async () => {
    const { entries } = decode(backup)
    restore(owner, entries, collections)
    const saved = currentEntries(owner)
    for (const keys of [collections, ...collections.map((k) => [k]), ['preferences', 'settings'] as const]) {
      const text = encodeBackup(saved, keys, new Date())
      expect(text).not.toContain(owner)
      expect(text).not.toContain('Alex B')
      expect(Object.keys(JSON.parse(text).collections)).toEqual([...keys])
      expect(defaultSelection(decodeBackup(text).entries)).toEqual([...keys])
    }
    await shareBackup(owner, saved, ['preferences'])
    expect(shared[0].uri).toMatch(/DYELry-Alex B-.*\.json$/)
    const source = sharedText(0)
    useUsersStore.getState().selectUser(other)
    restore(other, decodeBackup(source).entries, ['preferences'])
    expect(useUsersStore.getState().targets).toEqual(preferences.weeklyTargets)
    useUsersStore.getState().load()
    expect(useUsersStore.getState().targets).toEqual(preferences.weeklyTargets)
    expect(files.has(path(SESSIONS, other))).toBe(false)
  })
  test('rejects malformed and unsupported files, keeps valid siblings and distinguishes missing from empty', () => {
    for (const bad of ['{', JSON.stringify({ ...backup, version: 9 }), JSON.stringify({ ...backup, format: 'other' }), '{}'])
      expect(() => decodeBackup(bad)).toThrow()
    const local = decode(backup).entries
    const { entries } = decode({
      ...backup,
      collections: {
        sessions: { version: 3, state: { sessions: [null] } },
        exerciseData: backup.collections.exerciseData,
        preferences,
      },
    })
    expect(entries.sessions?.status).toBe('invalid')
    expect(entries.templates).toBeUndefined()
    expect(defaultSelection(entries, local)).toEqual(['exerciseData', 'preferences'])
    const empty = decode({ ...backup, collections: { preferences: { version: 1, weeklyTargets: {} } } }).entries
    expect(defaultSelection(empty, local)).toEqual([])
    expect(erasesData(empty.preferences, local.preferences)).toBe(true)
    expect(defaultSelection(empty, empty)).toEqual(['preferences'])
    expect(() => restore(owner, entries, [])).toThrow()
    expect(() => restore(owner, entries, ['sessions', 'preferences'])).toThrow()
    const broken = seedFile(SESSIONS, 'damaged')
    restore(owner, entries, defaultSelection(entries, local))
    expect(readFile(broken)).toBe('damaged')
    expect(useUsersStore.getState().targets).toEqual(preferences.weeklyTargets)
  })
  test('validates preference ranges and settings independently', () => {
    for (const weeklyTargets of [
      undefined,
      { Invalid: {} },
      { Pecs: { sets: [5, 2] } },
      { Pecs: { volume: [1.2, 7] } },
      { Pecs: { tension: [2, -1] } },
    ]) {
      const { entries } = decode({ ...backup, collections: { preferences: { version: 1, weeklyTargets }, settings } })
      expect(defaultSelection(entries)).toEqual(['settings'])
    }
    for (const invalid of [{ appearance: 'green' }, { language: 'fr' }, { prefillNewSets: 1 }]) {
      const { entries } = decode({ ...backup, collections: { settings: { ...settings, ...invalid } } })
      expect(defaultSelection(entries)).toEqual([])
    }
  })
  test('clears each profile collection separately, preserving settings and the other profile', () => {
    const { entries } = decode(backup)
    restore(owner, entries, collections)
    seedFile(SESSIONS, 'other', other)
    for (const key of [SESSIONS, EXERCISE_DATA, TEMPLATES, 'preferences'] as const) {
      const before = currentEntries(owner)
      clearCollection(owner, key)
      const after = currentEntries(owner)
      expect(after[key]).toMatchObject({ count: 0 })
      for (const k of collections) if (k !== key) expect(after[k]).toEqual(before[k])
    }
    expect(readFile(path(SESSIONS, other))).toBe('other')
    expect(() => clearCollection(other, 'preferences')).toThrow()
  })
  for (const step of ['sessions', 'templates', 'exercise-data', 'preferences', 'settings']) {
    test('rolls back and retries a failed ' + step + ' install, including previously absent files', () => {
      const { entries } = decode(backup)
      const source = seedFile(SESSIONS, raw(SESSIONS, [], 3))
      const initial = readFile(source)
      const before = useUsersStore.getState().targets
      interceptMove = (from, to) => {
        if (from.endsWith('.previous') || (from.endsWith('.pending') && to.endsWith('/' + step + '.json'))) throw Error('interrupt')
      }
      using warn = spyOn(console, 'warn').mockImplementation(() => {})
      expect(() => restore(owner, entries, collections)).toThrow()
      expect(useUsersStore.getState().targets).toBe(before)
      expect(warn).toHaveBeenCalled()
      interceptMove = undefined
      useUsersStore.getState().load()
      expect(readFile(source)).toBe(initial)
      expect([...files.keys()].filter((path) => path.endsWith('.json')).sort()).toEqual([source, path(USERS)].sort())
      restore(owner, entries, collections)
      expect(useUsersStore.getState().targets).toEqual(preferences.weeklyTargets)
      expect(currentEntries(owner).settings).toMatchObject({ settings })
      expect(useSessionsStore.getState().sessions[0].title).toBe('Push')
    })
  }
})
