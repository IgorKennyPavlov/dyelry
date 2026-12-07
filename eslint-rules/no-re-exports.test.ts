import { ESLint } from 'eslint'
import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'

const eslint = new ESLint({
  cwd: path.resolve(import.meta.dirname, '..'),
  // These in-memory fixtures only exercise syntax and do not belong to the app's TypeScript project.
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false } },
    rules: { 'dyelry/prefer-attempt': 'off' },
  },
})

async function check(source: string, expectedCount: number, extension: 'ts' | 'tsx' | 'js' | 'jsx' = 'ts') {
  const [{ messages }] = await eslint.lintText(`${source}\n`, { filePath: `src/re-export-fixture.${extension}` })
  assert.deepEqual(
    messages.filter((message) => message.fatal),
    [],
  )
  const reports = messages.filter((message) => message.ruleId === 'dyelry/no-re-exports')
  assert.deepEqual(
    reports.map((report) => report.severity),
    Array(expectedCount).fill(2),
  )
  return reports
}

const reExports = {
  'star export': "export * from './dep'",
  'namespace export': "export * as feature from './dep'",
  'named exports': "export { item, other as alias } from './dep'",
  'default export from a module': "export { default } from './dep'",
  'named export as default': "export { item as default } from './dep'",
  'type star export': "export type * from './dep'",
  'type namespace export': "export type * as feature from './dep'",
  'type export': "export type { TItem } from './dep'",
  'inline type export': "export { type TItem } from './dep'",
  'imported binding': "import { item as local } from './dep'; export { local as alias }",
  'imported namespace': "import * as feature from './dep'; export { feature }",
  'imported default': "import item from './dep'; export default item",
  'imported binding exported as default': "import { item } from './dep'; export { item as default }",
  'namespace member as default': "import * as feature from './dep'; export default feature.item",
  'member of an imported default': "import ui from './ui'; export default ui.Button",
  'nested member of an imported namespace': "import * as ui from './ui'; export default ui.controls.Button",
  'optional member of an imported default': "import ui from './ui'; export default ui?.Button",
  'computed member of a named import': "import { ui } from './ui'; export default ui['Button']",
  'type assertion on an imported default': "import item from './dep'; export default (item as unknown)",
  'imported type': "import type { TItem } from './dep'; export type { TItem }",
  'aliased type imported and exported inline': "import { type TItem as TLocal } from './dep'; export { type TLocal as TPublic }",
  'external TypeScript import alias': "export import Item = require('./dep')",
  'export assignment of an external TypeScript import alias': "import Item = require('./dep'); export = Item",
  'TypeScript alias of an imported member': "import * as feature from './dep'; export import Item = feature.Item",
  'indirect TypeScript alias of an imported member': "import * as feature from './dep'; import Item = feature.Item; export { Item }",
}

for (const [name, source] of Object.entries(reExports)) {
  test(`rejects ${name}`, async () => {
    await check(source, 1)
  })
}

test('reports only the imported binding in a mixed export list', async () => {
  const source = "import { item } from './dep'; const local = 1; export { local, item }"
  const [report] = await check(source, 1)
  assert.equal(report.message, 'Import this dependency directly from its defining module.')
  assert.equal(report.column, source.lastIndexOf('item') + 1)
  assert.ok(report.endColumn !== undefined)
  assert.equal(report.endColumn - report.column, 'item'.length)
})

test('enforces the rule in JavaScript and JSX source', async () => {
  await check("export * as feature from './dep'", 1, 'js')
  await check("import Route from './dep'; export default Route", 1, 'jsx')
})

const localExports = {
  'local value and type declarations': 'export const item = 1; export interface IItem { id: number }; export type TItem = IItem',
  'separate exports of a local value and type': 'const item = 1; type TItem = number; export { item as alias, type TItem }',
  'Expo Router default and bare setup imports':
    "import './global/global.css'; import './global/i18n/i18n'; const Route = () => null; export default Route",
  'locally defined TSX default': 'export default function Route() { return <></> }',
  'nested member of a local object': 'const ui = { controls: { Button: 1 } }; export default ui?.controls.Button',
  'member of a local object selected with an imported key': "import { key } from './ui'; const ui = { Button: 1 }; export default ui[key]",
  'new value computed from an import': "import { makeItem } from './dep'; export default makeItem()",
  'member of a value computed by an optional call chain': "import ui from './ui'; export default ui?.make().Button",
  'local declaration with a type from an import': "import type { TItem } from './dep'; export type TItems = TItem[]",
  'alias from a local TypeScript namespace': 'namespace Local { export const item = 1 }; import item = Local.item; export { item }',
}

for (const [name, source] of Object.entries(localExports)) {
  test(`allows ${name}`, async () => {
    await check(source, 0, 'tsx')
  })
}
