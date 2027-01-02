import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import type { Device } from './device'
import { fixtures, SOURCE, type TFixture } from './fixtures'

const COPY = 'Alpha(copy)'

const copy = (device: Device) => {
  device.tap('Edit Alpha,')
  device.type(SOURCE, 'Draft')
  device.wait('AlphaDraft', { field: true })
  device.tap('To templates')
  device.tap('Create template', { scrollDown: true })
  device.wait('Templates', { selected: true })
  device.type('Template or movement', 'Alpha')
  device.wait('Create session, ' + COPY)
  const copies = device.read('templates').filter((row) => row.title === COPY)
  assert.equal(copies.length, 1, 'Expected one saved Template')
  const plan = copies[0].exercises?.[0].sets
  assert.equal(plan?.length, 1)
  assert.deepEqual(Object.keys(plan[0]), ['id'], 'Template retained a measurement')
  device.tap('Create session, ' + COPY)
  device.wait('AlphaDraft', { field: true })
  const sessions = device.read('sessions')
  assert.deepEqual(
    sessions.map((row) => row.title),
    [SOURCE, COPY],
    'Expected the saved source and exactly one copy',
  )
  const exercise = sessions[1].exercises?.[0]
  assert.equal(exercise?.title, 'Bench')
  assert.equal(exercise.sets?.length, 1)
  const [set] = exercise.sets
  assert.equal(set.planned, true)
  assert.deepEqual(Object.keys(set).sort(), ['id', 'planned'], 'Planned set retained a measurement')
}

const copyAfterLibraryVisit = (device: Device) => {
  device.tap('Library')
  device.tap('Movements')
  device.wait('Movement or muscle')
  device.tap('Sessions')
  copy(device)
}

const cancel = (device: Device) => {
  device.tap('Edit Alpha,')
  device.tap('Delete session')
  device.tap('Cancel')
  device.wait('To templates')
  device.restart()
  assert.deepEqual(device.read('sessions'), fixtures('base').sessions, 'Cancel changed the original')
}

const search = (device: Device) => {
  device.type('Search sessions or exercises', 'Missing')
  device.wait('No matching sessions')
  device.tap('Clear search')
  device.wait('Edit Alpha,')

  device.tap('Library')
  device.type('Template or movement', 'Plan11')
  device.tap('Plan11, Exercises')
  device.wait('Movement11')
  device.back()
  device.wait('Edit, Plan11')
}

const bodyweight = (device: Device) => {
  device.tap('Review negative load')
  device.wait('Check these sets')
  device.tap('80 × 65% - 55 = -3 kg')
  device.wait('Body weight (kg)')
  device.tap('Decrease Assistance (kg)')
  device.tap('Decrease Assistance (kg)')
  device.wait('Effective load (65%) · 2 kg')
  device.tap('Save set')
  const readSet = () => {
    const set = device.read('sessions')[0].exercises?.[0].sets?.[0]
    assert(set, 'Missing Bench set')
    return set
  }
  // The live rest timer prevents UI Automator from reaching idle. Wait for the write itself.
  device.step = 'wait for the corrected measurement to persist'
  const deadline = performance.now() + 10_000
  while (true) {
    const load = readSet().bodyLoad
    if (load?.kind === 'assisted' && load.amount === 50) break
    assert(performance.now() < deadline, device.step)
    Bun.sleepSync(200)
  }
  device.restart()
  const saved = readSet()
  assert.deepEqual(saved.bodyLoad, { kind: 'assisted', body: 80, amount: 50 })
  assert(!('weight' in saved), 'Expected measured inputs without derived weight')
  assert(!device.last.includes('Review negative load'), 'Warning persisted after correction')
  device.tap('Library')
  device.tap('Movements')
  device.tap('Bench, Reps')
  device.wait('Bodyweight exercise', { checked: true, scrollDown: true })
  device.tap('Bodyweight exercise')
  device.wait('Bodyweight exercise', { checked: false })
  device.tap('Save')
  device.wait('Review changes')
  device.tap('Cancel')
  assert('bodyLoad' in readSet(), 'Cancel converted the measurement')
  device.tap('Save')
  device.tap('Save and remove data')
  device.wait('Movement or muscle')
  device.restart()
  const converted = readSet()
  assert(converted.weight === 2 && !('bodyLoad' in converted), 'Expected exactly one ordinary weight after confirmation')
  assert(!('bodyWeightRate' in device.read('exerciseData').Bench), 'Stale percentage')
}

const draft = (device: Device) => {
  device.tap('Edit Alpha,')
  device.type(SOURCE, 'Draft')
  device.wait('AlphaDraft', { field: true })
  device.tap('Progress')
  device.wait('Muscles')
  device.back()
  device.wait('AlphaDraft', { field: true })
  device.back()
  device.wait('Discard unsaved changes?')
  device.tap('Cancel', { exact: true })
  device.wait('AlphaDraft', { field: true })
  device.back()
  device.tap('Discard', { exact: true })
  device.wait('Edit Alpha,')
  assert.deepEqual(device.read('sessions'), fixtures('base').sessions, 'Discard changed the saved Session')
}

const progress = (device: Device) => {
  device.tap('Progress')
  device.wait('Muscles')
  device.tap('Volume')
  device.tap('Incomplete weight results.', { scrollDown: true })
  device.tap('80 × 65% - 55 = -3 kg')
  device.wait('Body weight (kg)')
  device.back()
  device.wait('Volume', { selected: true })
  device.tap('Exercises', { scrollUp: true })
  device.tap('Bench', { scrollDown: true })
  device.wait('Max weight')
  device.back()
  device.wait('Exercises', { selected: true })
  device.back()
  device.wait('Edit Alpha,')
}

const details = (device: Device) => {
  device.tap('Progress')
  device.tap('Reporting period')
  device.tap('Last 30 days', { exact: true })
  device.tap('Pecs', { scrollDown: true })
  device.wait('Back', { exact: true })
  device.wait('Sets', { selected: true })
  assert(!device.last.includes('Muscles'), 'Overview controls are accessible behind muscle detail')
  device.tap('Volume', { exact: true })
  device.tap('Reporting period')
  device.tap('Last 90 days', { exact: true })
  device.wait('Volume', { selected: true })
  device.tap('Back', { exact: true })
  device.wait('Muscles', { selected: true, scrollUp: true })
  device.wait('Reporting period, Last 90 days')
  device.wait('Volume', { selected: true })
  device.wait('Pecs', { selected: true, scrollDown: true })

  device.tap('Exercises', { exact: true, scrollUp: true })
  device.type('Search', 'Ben')
  device.tap('Bench', { scrollDown: true })
  device.wait('Max weight', { selected: true })
  assert(!device.last.includes('Muscles'), 'Overview controls are accessible behind exercise detail')
  device.tap('Previous period')
  device.wait('No sets in this period')
  device.wait('Bench', { exact: true })
  device.tap('Next period')
  device.wait('Max weight', { selected: true })
  device.back()
  device.wait('Exercises', { selected: true })
  device.wait('Ben', { field: true })
  device.wait('Bench', { selected: true })
}

const assignment = (device: Device) => {
  device.tap('Progress')
  device.tap('Exercises', { exact: true, scrollUp: true })
  device.tap('Review unassigned')
  device.tap('Bench', { scrollDown: true })
  device.wait('Max weight', { selected: true })
  device.tap('Bench, Unassigned', { scrollDown: true })
  device.wait('Movement settings', { exact: true })
  device.back()
  device.tap('Bench, Unassigned', { scrollDown: true })
  device.tap('Add muscle group', { scrollDown: true })
  device.tap('+ Pecs', { scrollDown: true })
  device.tap('Remove Pecs', { scrollDown: true })
  device.tap('Add muscle group', { scrollDown: true })
  device.tap('+ Pecs', { scrollDown: true })
  device.tap('Save', { exact: true })
  device.wait('Exercises', { selected: true })
  device.wait('Muscle data for 1 of 1 sets')
  assert(!device.last.includes('Review unassigned'), 'Last assignment left the missing list open')
}

const profiles = (device: Device) => {
  device.tap('Settings')
  device.tap('Prefill from previous set', { scrollDown: true, checked: true })
  device.wait('Prefill from previous set', { checked: false })
  device.back()
  device.type('New profile', 'Alex%sB')
  device.tap('Add profile')
  device.wait('Alex B')
  device.type('New profile', 'Alex_B')
  device.tap('Add profile')
  device.wait('Alex_B')
  const base = 'files/dyelry/profiles/'
  const index = () => JSON.parse(device.contents(base + 'index.json'))
  const [first, second] = index().profiles
  assert.equal(first.name, 'Alex B')
  assert.equal(second.name, 'Alex_B')
  assert.notEqual(first.id, second.id)
  for (const [i, user] of [first, second].entries()) {
    device.seed(base + user.id + '/sessions.json', { version: 3, state: { sessions: [{ id: 'test', title: 'Trial' + i }] } })
  }
  device.tap(first.name)
  device.wait('Edit Trial0,')
  device.tap(first.name)
  device.tap('Sign out')
  device.tap('Deleting user Alex B')
  device.tap('Delete', { exact: true })
  device.wait('Alex_B')
  assert.deepEqual(index().profiles, [second])
  device.tap(second.name)
  device.wait('Edit Trial1,')
  device.restart('Edit Trial1,')
  device.tap(second.name)
  device.tap('Settings')
  device.wait('Prefill from previous set', { checked: false, scrollDown: true })
  assert.equal(index().activeId, second.id)
  assert.equal(device.contents('files/dyelry/users/users.json'), JSON.stringify({ version: 0, state: { users: { Legacy: true } } }))
  assert.equal(device.contents('cache/sessions-Legacy/sessions-Legacy.json'), JSON.stringify({ version: 2, state: { sessions: [] } }))
}

const backup = (device: Device) => {
  const original = device.read('templates')
  device.tap('QA')
  device.tap('Export', { exact: true })
  device.wait('Sessions', { checked: true })
  device.tap('Sessions', { checked: true })
  device.tap('Export selected')
  Bun.sleepSync(1100)
  const copy = device.sharedCopy('DYELry-QA-')
  const data = JSON.parse(copy.toString())

  assert.deepEqual(Object.keys(data.collections), ['templates', 'exerciseData', 'programs', 'settings'])
  device.back()
  device.wait('Export selected')
  device.back()
  device.tap('QA')
  device.tap('Settings')
  device.tap('Manage data', { scrollDown: true })
  device.tap('Clear Templates')
  device.tap('Cancel')
  assert.deepEqual(device.read('templates'), original)
  device.tap('Clear Templates')
  device.tap('Delete', { exact: true })
  device.wait('Manage data')
  assert.deepEqual(device.read('templates'), [])
  device.back()
  device.wait('Settings')
  device.back()
  const single = device.pickJSON(Buffer.from(JSON.stringify(data.collections.templates)))
  device.wait('Could not open file')
  device.tap('OK', { exact: true })
  device.removeFixture(single)
  assert.deepEqual(device.read('templates'), [])
  const file = device.pickJSON(copy)
  device.wait('Templates', { checked: true })
  device.tap('Import selected')
  device.tap('Cancel')
  assert.deepEqual(device.read('templates'), [])
  device.tap('Import selected')
  device.tap('Replace selected', { scrollDown: true })
  device.wait('Import complete')
  device.removeFixture(file)
  device.restart()
  assert.deepEqual(device.read('templates'), original)
  assert.deepEqual(device.read('sessions'), fixtures('base').sessions)
}

const recovery = (device: Device) => {
  const { path, payload } = device.damageProfile()
  const title = 'Could not load data for QA'
  device.restart(title)
  device.wait('Save original file, Templates', { scrollDown: true })
  device.tap('Retry', { scrollDown: true })
  device.wait(title)
  device.tap('Save original file, Sessions', { scrollDown: true })
  Bun.sleepSync(1100)
  const copy = device.sharedCopy('DYELry-sessions-original')
  assert.deepEqual(copy, Buffer.from(payload))
  device.back()
  device.tap('Cancel', { scrollDown: true })
  device.tap('QA')
  device.tap('Export', { exact: true })
  device.wait(title)
  device.tap('Save original file, Templates', { scrollDown: true })
  Bun.sleepSync(1100)
  const templates = JSON.parse(device.sharedCopy('DYELry-templates-original').toString())
  assert.deepEqual(templates.state.templates, [null])
  device.back()
  device.tap('Cancel', { scrollDown: true })
  device.wait('Export selected')
  device.back()
  const file = device.pickJSON(copy)
  device.wait('Could not open file')
  device.tap('OK', { exact: true })
  device.removeFixture(file)
  device.restart(title)
  assert.equal(device.contents(path), payload)
  device.tap('Cancel', { scrollDown: true })

  // Repair both copies externally and import them together in a portable backup.
  const sessions = JSON.parse(copy.toString())
  const session = sessions.state.sessions[0]
  session.title = 'Repaired'
  session.exercises[0].sets[0].side = 'Left'
  templates.state.templates = [{ id: 'repair', title: 'Repair' }]
  const backup = { format: 'DYELry', version: 1, exportedAt: new Date().toISOString(), collections: { sessions, templates } }
  const repaired = device.pickJSON(Buffer.from(JSON.stringify(backup)))
  device.wait('Sessions', { checked: true })
  device.tap('Import selected')
  device.tap('Replace selected', { scrollDown: true })
  device.wait('Import complete')
  device.removeFixture(repaired)
  device.restart('Edit Repaired,')
  assert.deepEqual(device.read('sessions'), sessions.state.sessions)
  assert.deepEqual(JSON.parse(device.contents(path.replace('sessions.json', 'templates.json'))), templates)
}

interface IFlow {
  fixture: TFixture
  run: (device: Device) => void
}

const effort = (device: Device) => {
  device.tap('Alpha')
  device.tap('Bench')
  device.tap('#1')
  device.wait('Ok', { checked: true, scrollDown: true })

  const help = () => {
    device.tap('Effort guide', { scrollDown: true })
    device.wait('How much more')
  }

  help()
  device.back()
  device.wait('Save set')
  device.back()
  device.wait('Add set')
  device.tap('#1')
  device.tap('Increase Reps', { scrollDown: true })
  device.tap('Hard', { scrollDown: true })
  help()
  const close = device.wait('Close', { exact: true })
  const heading = device.wait('Effort guide', { exact: true })
  assert(close.x > heading.x && close.y >= heading.top && close.y <= heading.bottom, 'Close must be beside the sheet title')
  device.wait('Timed holds', { scrollDown: true })

  assert.deepEqual(device.wait('Close', { exact: true }), close, 'Close moved while scrolling the guide')
  device.tap('Close', { exact: true })
  device.wait('Hard', { checked: true, scrollDown: true })
  help()
  device.back()
  device.tap('Save set')
  device.wait('Add set')
  const saved = device.read('sessions')[0].exercises?.[0].sets?.[0]

  assert.equal(saved?.feels, 'Hard')
  assert.equal(saved?.reps, 9)
}

const prefill = (device: Device) => {
  device.tap('Alpha')
  device.tap('Bench')
  device.tap('#3', { scrollDown: true })
  device.wait('From target', { scrollDown: true })
  assert(device.last.some((v) => v.includes('From this exercise') && v.includes('Weight (kg)')))
  device.tap('Save set')
  device.wait('Add set')

  const saved = () => device.read('sessions')[0].exercises?.[0].sets?.[2]

  assert.equal(saved()?.weight, 70)
  assert.equal(saved()?.reps, 9)
  assert.equal(saved()?.side, 'Left')
  device.tap('#3', { scrollDown: true })
  device.tap('Copy from history', { scrollDown: true })
  device.tap('78 kg', { scrollDown: true })
  device.wait('Save set')

  assert.equal(saved()?.weight, 70)
  device.tap('Save set')
  device.wait('Add set')

  assert.equal(saved()?.weight, 78)
  assert.equal(saved()?.reps, 7)
  assert.equal(saved()?.side, 'Left')
  assert.deepEqual(saved()?.prescription, { weight: [60, 80], reps: 9 })
}

const program = (device: Device) => {
  const path = device.pickJSON(readFileSync('docs/programs/v1/upper-lower.dyelry.json'))
  device.wait('Upper + Lower')
  device.tap('Import program', { scrollDown: true })
  device.wait('Program added')
  device.tap('OK')
  device.removeFixture(path)
  device.tap('Library')
  device.tap('Programs')
  device.tap('Upper + Lower')
  device.tap('1. Upper A', { scrollDown: true })
  device.tap('Create session')
  device.wait('Push + pull')
  const session = device.read('sessions').at(-1)

  assert.equal(session?.sequences?.length, 2)
  const bench = session?.exercises?.[0].sets?.[0]

  assert.equal(bench?.start, undefined)
  assert.equal(bench?.weight, undefined)
  assert.equal(bench?.prescription?.weight, 80)
  device.restart()
  device.tap('Add session')
  device.tap('From program')
  device.tap('Upper + Lower')
  device.wait('2. Lower A')
  device.tap('Create session')
  device.wait('Squat')

  assert.equal(device.read('sessions').length, 3)
}

const steps = (device: Device) => {
  const open = () => {
    device.tap('Library')
    device.tap('Programs')
    device.tap('Extended')
    device.wait('Jump to Next · 32')
  }

  const taken = 'Taken, 32. Series'
  const search = 'Number, title or movement'
  open()
  device.wait(taken, { checked: true })
  device.wait(search, { field: true, scrollUp: true })
  device.type(search, 'Pullover')
  device.wait('94. Series')
  device.tap('Jump to Next · 32')
  device.wait('→ Next')
  device.tap(taken, { checked: true })
  device.wait(taken, { checked: false })
  device.restart()
  open()
  device.wait(taken, { checked: false })

  assert.equal(device.read('programs')?.[0].next, 31)
}

const overview = (device: Device) => {
  device.tap('Progress')
  device.wait('Muscles', { selected: true })
  assert(!device.last.includes('Overview'))
  device.tap('QA')
  device.tap('Settings')
  device.tap('Gamification', { scrollDown: true, checked: false })
  device.wait('Manual', { scrollDown: true, checked: true })
  device.back()
  device.wait('Overview', { selected: true })
  device.tap('Refresh', { exact: true, scrollDown: true })
  device.wait('New medals')
  device.tap('Close', { exact: true })
  // The XP legend follows both figures and must be visible without scrolling.
  device.wait('XP · 0 -')
  device.wait('Level 1', { scrollDown: true })
  device.tap('Hall of Fame', { scrollDown: true })
  device.wait('Bench', { scrollDown: true })
  device.back()
  device.tap('Medals', { exact: true, scrollDown: true })
  device.tap('Strength', { scrollDown: true })
  device.wait('More weight for the same reps, or a new best in both.')
  device.wait('Previous result', { scrollDown: true })
  device.back()
  device.wait('Strength')
  device.back()

  const filter = 'Filter by Movement'
  device.wait(filter, { field: true, scrollDown: true })
  device.type(filter, 'Bench', true)
  device.tap('Clear search', { exact: true })
  device.dismissKeyboard()
  device.wait(filter, { field: true, scrollDown: true })
  assert(!device.last.includes('Clear search'))

  device.tap('Share report', { scrollDown: true })
  device.tap('JSON', { exact: true })
  device.wait('Inspect JSON', { scrollDown: true })
  device.tap('Share', { scrollDown: true, exact: true })
  Bun.sleepSync(1300)
  const text = device.sharedCopy('DYELry-Progress').toString()
  const report = JSON.parse(text)
  assert.equal(report.format, 'DYELryProgress')
  assert.equal(report.level, 1)
  assert.equal(report.xp, 2900)
  assert.equal(report.inputs.length, 2)
  assert(!/secret|trial|Alpha/.test(text))
  device.back()
  device.wait('Inspect JSON', { scrollDown: true })
  device.back()
  device.wait('Share report')
  device.restart()
  device.tap('Progress')
  device.wait('XP · 0 -')
  device.wait('Level 1', { scrollDown: true })
}

export const flows = {
  overview: { fixture: 'progression', run: overview },
  steps: { fixture: 'steps', run: steps },
  prefill: { fixture: 'prefill', run: prefill },
  program: { fixture: 'base', run: program },
  effort: { fixture: 'effort', run: effort },
  recovery: { fixture: 'completed', run: recovery },
  backup: { fixture: 'base', run: backup },
  copy: { fixture: 'base', run: copyAfterLibraryVisit },
  fresh: { fixture: 'base', run: copy },
  cancel: { fixture: 'base', run: cancel },
  search: { fixture: 'base', run: search },
  bodyweight: { fixture: 'assisted', run: bodyweight },
  draft: { fixture: 'base', run: draft },
  progress: { fixture: 'assisted', run: progress },
  details: { fixture: 'completed', run: details },
  profiles: { fixture: 'legacy', run: profiles },
  assignment: { fixture: 'unassigned', run: assignment },
} satisfies Record<string, IFlow>
