import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { fixtures, QA_AVD, QA_PACKAGE, type IFixtures, type TFixture } from './fixtures'

export type TWidth = 'cover' | 'narrow'
type TNode = Bun.XML.Node['attributes']
interface ISelector {
  field?: boolean
  exact?: boolean
  selected?: boolean
  checked?: boolean
  scrollDown?: boolean
  scrollUp?: boolean
}

const profile = 'ffdbf759-fa04-4363-ac72-041c0d67a74d'
const base = 'files/dyelry/profiles'
const bounds = (node: TNode) => {
  const coords = node.bounds.match(/-?\d+/g)?.map(Number)
  assert(coords?.length === 4, `Invalid bounds ${node.bounds}`)
  const [left, top, right, bottom] = coords
  return { x: Math.floor((left + right) / 2), y: Math.floor((top + bottom) / 2), top, bottom, visible: right > left && bottom > top }
}

const hierarchy = (dump: string) => {
  const start = dump.indexOf('<hierarchy')
  const end = dump.indexOf('</hierarchy>')
  return start >= 0 && end > start ? dump.slice(start, end + '</hierarchy>'.length) : ''
}

const collectNodes = (element: Bun.XML.Node, nodes: TNode[]) => {
  if (element.name === 'node' && [QA_PACKAGE, 'com.android.documentsui'].includes(element.attributes.package)) nodes.push(element.attributes)
  for (const child of element.children) {
    if (typeof child === 'object' && 'name' in child) collectNodes(child, nodes)
  }
}

export class Device {
  step = 'verify target'
  last: string[] = []

  constructor(private readonly serial: string) {
    assert.match(serial, /^emulator-\d+$/, 'Pass one explicit Android emulator serial')
  }

  private adb(args: string[], stdin?: Buffer) {
    const result = Bun.spawnSync(['adb', '-s', this.serial, ...args], { stdin, timeout: 25_000 })
    if (!result.success) throw Error(`adb ${args.join(' ')} failed (${result.exitCode}): ${result.stderr.toString().trim()}`)
    return result.stdout
  }

  private shell(...args: string[]) {
    return this.adb(['shell', ...args])
      .toString()
      .trim()
  }

  verify(apk: string) {
    assert.equal(this.adb(['get-state']).toString().trim(), 'device', 'Emulator offline')
    assert.equal(this.adb(['emu', 'avd', 'name']).toString().split(/\r?\n/)[0], QA_AVD, 'Unexpected AVD')
    assert.equal(this.shell('getprop', 'ro.kernel.qemu'), '1', 'Expected an emulator')
    assert.equal(this.shell('getprop', 'sys.boot_completed'), '1', 'Boot incomplete')
    const locale = this.shell('getprop', 'persist.sys.locale') || this.shell('getprop', 'ro.product.locale')
    assert(locale.startsWith('en'), 'Use an English AVD')
    const installed = this.shell('pm', 'path', QA_PACKAGE)
    assert.match(installed, /^package:\/\S+\.apk$/, 'Expected one installed QA package')
    const digest = Bun.SHA256.hash(readFileSync(apk), 'hex')
    assert.equal(this.shell('sha256sum', installed.slice('package:'.length)).split(' ')[0], digest, 'Installed APK differs from --apk')
    assert(this.shell('run-as', QA_PACKAGE, 'pwd').endsWith('/' + QA_PACKAGE), 'Expected a debuggable QA build')
    return digest
  }

  private launch(label = 'Edit Alpha,') {
    this.shell('am', 'start', '-W', '-n', QA_PACKAGE + '/.MainActivity')
    this.wait(label)
  }

  restart(label?: string) {
    this.shell('am', 'force-stop', QA_PACKAGE)
    this.launch(label)
  }

  reset(width: TWidth, kind: TFixture) {
    this.step = 'reset QA fixtures'
    this.last = []
    assert.equal(this.shell('pm', 'clear', QA_PACKAGE), 'Success', 'Could not reset QA package')
    this.shell('wm', 'size', width === 'cover' ? '1080x2520' : '840x1600')
    this.shell('wm', 'density', '420')
    this.shell('settings', 'put', 'system', 'font_scale', width === 'cover' ? '1' : '1.3')
    this.shell('cmd', 'uimode', 'night', width === 'cover' ? 'yes' : 'no')

    if (kind === 'legacy') {
      this.seed('files/dyelry/users/users.json', { version: 0, state: { users: { Legacy: true } } })
      this.seed('cache/sessions-Legacy/sessions-Legacy.json', { version: 2, state: { sessions: [] } })
      this.launch('New profile')
      return
    }
    this.seed(base + '/index.json', { version: 1, activeId: profile, profiles: [{ id: profile, name: 'QA' }] })
    for (const [name, entries] of Object.entries(fixtures(kind))) {
      const key = name === 'exerciseData' ? 'exercise-data' : name
      this.seed(`${base}/${profile}/${key}.json`, { version: 3, state: { [name]: entries } })
    }
    this.launch()
  }

  seed(path: string, value: unknown) {
    assert.match(path, /^(files\/dyelry|cache)\/[a-zA-Z0-9/-]+\.json$/)
    this.shell('run-as', QA_PACKAGE, 'mkdir', '-p', path.slice(0, path.lastIndexOf('/')))
    this.adb(['shell', '-T', 'run-as', QA_PACKAGE, 'sh', '-c', `'cat > ${path}'`], Buffer.from(JSON.stringify(value)))
  }
  contents(path: string) {
    assert.match(path, /^(files\/dyelry|cache)\/[a-zA-Z0-9/-]+\.json$/)
    return this.shell('run-as', QA_PACKAGE, 'cat', path)
  }
  read<K extends keyof IFixtures>(name: K): IFixtures[K] {
    const key = name === 'exerciseData' ? 'exercise-data' : name
    return JSON.parse(this.contents(`${base}/${profile}/${key}.json`)).state[name]
  }

  damageProfile() {
    const source = `${base}/${profile}`
    const payload = JSON.stringify({
      version: 3,
      state: { sessions: [{ id: 'bad', exercises: [{ id: 'ex', title: 'Bench', sets: [{ id: 'set', side: '' }] }] }] },
    })
    const path = source + '/sessions.json'
    this.adb(['shell', '-T', 'run-as', QA_PACKAGE, 'sh', '-c', `'cat > ${path}'`], Buffer.from(payload))
    this.seed(source + '/templates.json', { version: 3, state: { templates: [null] } })
    return { path, payload }
  }

  sharedCopy(prefix: string) {
    const paths = this.shell('run-as', QA_PACKAGE, 'find', 'cache/dyelry-shares', '-type', 'f').split('\n')
    const path = paths.find((p) => p.split('/').at(-1)?.startsWith(prefix))
    assert(path, 'Missing shared copy ' + prefix)
    assert.match(path, /^cache\/dyelry-shares\/[a-f0-9-]+\/[A-Za-z0-9_-]+\.json$/)
    return this.adb(['exec-out', 'run-as', QA_PACKAGE, 'cat', path])
  }

  pickJSON(data: Buffer) {
    // The app stays on the system picker. Only this synthetic document is staged by the test.
    const name = 'QA-' + crypto.randomUUID().slice(0, 8) + '.json'
    const file = '/sdcard/Download/' + name
    this.adb(['shell', '-T', 'cat > ' + file], data)
    this.shell('am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file://' + file)
    this.tap('QA')
    this.tap('Import', { exact: true })
    this.tap(name, { exact: true })
    return file
  }

  removeFixture(file: string) {
    assert.match(file, /^\/sdcard\/Download\/QA-[0-9a-f]{8}\.json$/)
    this.shell('rm', file)
  }

  private nodes() {
    const xml = hierarchy(this.adb(['exec-out', 'uiautomator', 'dump', '/dev/tty']).toString())
    const nodes: TNode[] = []
    if (xml) collectNodes(Bun.XML.parse(xml, { compact: false }), nodes)
    return nodes
  }

  wait(label: string, { field, selected, checked, exact, scrollDown, scrollUp }: ISelector = {}) {
    const matches = (value: string) =>
      exact ? value.toLowerCase() === label.toLowerCase() : value === label || value.startsWith(label + ' ') || value.startsWith(label + ',')
    this.step = `expected ${selected ? 'selected ' : ''}${label}`
    const deadline = performance.now() + (scrollUp ? 45_000 : 15_000)
    while (performance.now() < deadline) {
      const nodes = this.nodes()
      this.last = nodes
        .filter((n) => n.text || n['content-desc'])
        .map((n) => (n.selected === 'true' ? 'selected ' : '') + (n['content-desc'] || n.text))
      const node = nodes.find(
        (n) =>
          (!field || n.class.endsWith('EditText')) &&
          (!selected || n.selected === 'true') &&
          (checked === undefined || n.checked === String(checked)) &&
          (matches(n.text) || matches(n['content-desc'])),
      )
      const position = node && bounds(node)
      // Edge-to-edge screens can expose a row underneath Android's 48 dp navigation bar.
      const obscured = scrollDown && position && position.y >= bounds(nodes[0]).bottom - 126
      if (position?.visible && !obscured) return position
      // Foldable accessibility trees can omit offscreen rows or expose inverted bounds over the fixed footer.
      if (!position && !scrollDown && !scrollUp) continue
      const scroll = nodes.find((n) => n.class.endsWith('ScrollView') && n.scrollable === 'true')
      if (!scroll) continue
      const { x, top, bottom } = bounds(scroll)
      const inset = Math.floor((bottom - top) / 5)
      const [start, finish] = scrollUp || (position && position.bottom <= top) ? [top + inset, bottom - inset] : [bottom - inset, top + inset]
      this.shell('input', 'swipe', String(x), String(start), String(x), String(finish), scrollUp ? '75' : '350')
    }
    throw Error(`${this.step}, found ${JSON.stringify(this.last)}`)
  }

  tap(label: string, options?: ISelector) {
    const { x, y } = this.wait(label, options)
    this.shell('input', 'tap', String(x), String(y))
  }

  back() {
    this.shell('input', 'keyevent', 'BACK')
  }

  type(label: string, text: string, keepKeyboard = false) {
    this.tap(label, { field: true })
    this.shell('input', 'keyevent', 'KEYCODE_MOVE_END')
    this.shell('input', 'text', text)
    if (!keepKeyboard) this.dismissKeyboard()
  }

  dismissKeyboard() {
    if (this.shell('dumpsys', 'input_method').includes('mInputShown=true')) this.back()
  }

  evidence(context: object, error: unknown) {
    const dest = mkdtempSync(join(tmpdir(), 'dyelry-e2e-'))
    const failure = { ...context, serial: this.serial, avd: QA_AVD, step: this.step, observed: this.last, error: String(error) }
    writeFileSync(join(dest, 'failure.json'), JSON.stringify(failure, null, 2))
    console.error(`Failure evidence in ${dest}`)
    const captures = {
      'screen.png': ['screencap', '-p'],
      'tree.xml': ['uiautomator', 'dump', '/dev/tty'],
      'app.log': ['logcat', '-d', '-t', '300', 'ReactNativeJS:I', 'AndroidRuntime:E', '*:S'],
    }
    for (const [name, args] of Object.entries(captures)) {
      try {
        const data = this.adb(['exec-out', ...args])
        const start = name === 'screen.png' ? data.indexOf(Buffer.from([0x89, 0x50, 0x4e, 0x47])) : 0
        writeFileSync(join(dest, name), name === 'tree.xml' ? hierarchy(data.toString()) || data : data.subarray(Math.max(0, start)))
      } catch (captureError) {
        console.warn(`Could not capture ${name}`, captureError)
      }
    }
  }
}
