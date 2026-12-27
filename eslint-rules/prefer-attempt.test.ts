import { ESLint } from 'eslint'
import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'

const eslint = new ESLint({ cwd: path.resolve(import.meta.dirname, '..') })
const ruleId = 'dyelry/prefer-attempt'

// Use real app paths so the parser checks the in-memory fixtures with the app's TypeScript project.
async function check(source: string, filePath = 'src/global/helpers.ts') {
  const [{ messages }] = await eslint.lintText(`${source}\n`, { filePath })
  assert.deepEqual(
    messages.filter(({ fatal }) => fatal),
    [],
  )
  const reports = messages.filter((message) => message.ruleId === ruleId)
  assert.ok(reports.every(({ severity }) => severity === 2))
  return reports.map(({ messageId }) => messageId)
}

test('flags both native error and cleanup boundaries in app TypeScript', async () => {
  assert.deepEqual(await check('try { JSON.parse("") } catch {}\ntry { JSON.parse("") } finally {}'), ['tryStatement', 'tryStatement'])
})

test('flags catch on typed promises in app TSX', async () => {
  const reports = await check(
    `import { File } from 'expo-file-system'
const recover = () => undefined
declare const pending: Promise<string> | undefined
class Extended extends Promise<number> {}
declare const extended: Extended
const usePromise = <TPromise extends Promise<string>>(promise: TPromise) => promise.catch(recover)
const key = 'catch'
Promise.resolve(1).catch(recover)
pending?.catch(recover)
new File('file:///backup.json').text()['catch'](recover)
extended[key](recover)`,
    'src/features/settings/settings-option.tsx',
  )
  assert.deepEqual(reports, Array(5).fill('promiseCatch'))
})

test('accepts Zod and unrelated catch methods, including a local type named Promise', async () => {
  assert.deepEqual(
    await check(`import { z } from 'zod'
z.string().catch('fallback')
const handler = { catch: () => 1, then: () => 2 }
handler['catch']()
interface Promise { catch: () => number }
declare const local: Promise
local.catch()
globalThis.Promise.resolve(1).finally(() => undefined)`),
    [],
  )
})

test('allows the helpers and leaves tooling, tests, JavaScript and generated Expo types outside the rule', async () => {
  const [{ messages }] = await eslint.lintFiles(['src/global/attempt.ts'])
  assert.deepEqual(messages, [])

  const outside = ['eslint.config.ts', 'eslint-rules/prefer-attempt.ts', 'tests/attempt.test.ts', 'src/example.js', '.expo/types/router.d.ts']
  for (const filePath of outside) {
    const config = await eslint.calculateConfigForFile(filePath)
    assert.equal(config?.rules?.[ruleId], undefined, filePath)
    assert.ok(!Object.hasOwn(config?.languageOptions?.parserOptions ?? {}, 'projectService'), filePath)
  }
})
