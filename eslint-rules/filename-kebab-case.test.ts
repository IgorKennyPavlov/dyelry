import { ESLint } from 'eslint'
import assert from 'node:assert/strict'
import { basename, resolve } from 'node:path'
import { test } from 'node:test'

const eslint = new ESLint({
  cwd: resolve(import.meta.dirname, '..'),
  // In-memory fixtures do not belong to the app's TypeScript project.
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false } },
    rules: { 'dyelry/prefer-attempt': 'off' },
  },
})

async function checkFilename(filePath: string, accepted: boolean) {
  const [{ messages }] = await eslint.lintText('// Filename fixture.\n', { filePath })
  assert.deepEqual(
    messages.map(({ ruleId, severity, message, fix }) => ({ ruleId, severity, namesFile: message.includes(`"${basename(filePath)}"`), fix })),
    accepted ? [] : [{ ruleId: 'dyelry/filename-kebab-case', severity: 2, namesFile: true, fix: undefined }],
    filePath,
  )
}

const extensions = ['js', 'jsx', 'cjs', 'mjs', 'ts', 'tsx', 'cts', 'mts']

test('checks ordinary source names across all authored extensions', async () => {
  await Promise.all(
    extensions.flatMap((extension) => [
      checkFilename(`src/features/workout-editor-v2.${extension}`, true),
      checkFilename(`src/features/WorkoutEditor.${extension}`, false),
    ]),
  )
})

const validNames = [
  'src/global/settings.ios.ts',
  'src/global/module-shims.d.cts',
  'src/global/module-shims.d.mts',
  'src/global/platform-types.web.d.ts',
  'src/app/session-editor.tsx',
  'src/app/(tabs)/_layout.web.tsx',
  'src/app/(tabs)/[sessionID].tsx',
  'src/app/(tabs)/[...slug].native.tsx',
  'src/app/(tabs)/+not-found.tsx',
  'src/app/(tabs)/+not-found.web.tsx',
  'src/app/+html.tsx',
  'src/app/+middleware.ts',
  'src/app/+native-intent.tsx',
  'src/app/_sitemap.tsx',
  'src/app/endpoints/index+api.js',
  'src/app/endpoints/[sessionID]+api.ts',
  'src/app/endpoints/[...slug]+api.ts',
  'src/app/endpoints/sitemap-index.xml+api.ts',
  'src/app/favicon.ico+api.ts',
  'eslint-rules/OutsideScope.ts',
  'tests/OutsideScope.ts',
]

const invalidNames = [
  'src/global/_layout.tsx',
  'src/global/[sessionID].tsx',
  'src/global/+not-found.tsx',
  'src/global/catalog+api.ts',
  'src/global/workout_editor.ts',
  'src/global/workout--editor.ts',
  'src/global/ModuleShims.d.mts',
  'src/global/catalog.json.ts',
  'src/features/app/_layout.tsx',
  'src/features/src/app/[sessionID].tsx',
  'src/application/+html.tsx',
  'src/app/(tabs)/+html.tsx',
  'src/app/(tabs)/+middleware.ts',
  'src/app/(tabs)/+native-intent.tsx',
  'src/app/(tabs)/_sitemap.tsx',
  'src/app/(tabs).tsx',
  'src/app/SessionEditor.tsx',
  'src/app/_layout-helper.tsx',
  'src/app/_layout.d.ts',
  'src/app/_layout.cts',
  'src/app/+native-intent.ios.tsx',
  'src/app/+unknown.tsx',
  'src/app/+not-found-extra.tsx',
  'src/app/[sessionID]-editor.tsx',
  'src/app/[...].tsx',
  'src/app/+api.ts',
  'src/app/+fallback+api.ts',
  'src/app/SessionEditor+api.ts',
  'src/app/SessionEditor.json+api.ts',
  'src/app/sessions..json+api.ts',
  'src/app/sessions+api.web.ts',
  'src/app/sessions.ios+api.ts',
  'src/app/sessions+api.mts',
]

validNames.forEach((filePath) => test(`allows ${filePath}`, () => checkFilename(filePath, true)))
invalidNames.forEach((filePath) => test(`rejects ${filePath}`, () => checkFilename(filePath, false)))
