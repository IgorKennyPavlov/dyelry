import assert from 'node:assert/strict'
import { parseArgs } from 'node:util'

import { Device, type TWidth } from './device'
import { flows } from './flows'

const widths: TWidth[] = ['cover', 'narrow']
const { values } = parseArgs({
  options: {
    serial: { type: 'string' },
    apk: { type: 'string' },
    revision: { type: 'string' },
    flow: { type: 'string' },
    width: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
})
const usage = `bun run test:android --serial SERIAL --apk APK --revision REV [--flow ${Object.keys(flows).join('|')}] [--width ${widths.join('|')}]`
if (values.help) {
  console.log(usage)
  process.exit(0)
}

const { serial, apk, revision, flow, width } = values
assert(serial && apk && revision, usage)
const selectedWidths = widths.filter((value) => width === undefined || width === value)
const selectedFlows = Object.entries(flows).filter(([name]) => flow === undefined || flow === name)
assert(selectedWidths.length && selectedFlows.length, usage)

const device = new Device(serial)
const sha256 = device.verify(apk)
for (const layout of selectedWidths) {
  for (const [name, scenario] of selectedFlows) {
    console.log(`${layout} / ${name}`)
    const started = performance.now()
    try {
      device.reset(layout, scenario.fixture)
      scenario.run(device)
      console.log(`PASS (${((performance.now() - started) / 1000).toFixed(1)}s)`)
    } catch (error) {
      device.evidence({ revision, sha256, width: layout, flow: name }, error)
      throw error
    }
  }
}
