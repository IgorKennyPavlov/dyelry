import { $ } from 'bun'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { QA_PACKAGE } from './fixtures'

const revision = (await $`git rev-parse HEAD`.text()).trim()
const workspace = mkdtempSync(join(tmpdir(), 'dyelry-e2e-'))
console.log(`Building ${revision} in ${workspace}`)
await $`git archive ${revision} | tar -x -C ${workspace}`
await $`cp -R node_modules ${workspace}/`

// Only the archived copy gets the QA package ID and access to the fixture files.
const config = Bun.file(join(workspace, 'app.json'))
const app = await config.json()
const { expo } = app
expo.android.package = QA_PACKAGE
expo.name = 'DYELry QA'
await Bun.write(config, JSON.stringify(app))

const env = { ...process.env, EXPO_OFFLINE: '1', EXPO_NO_TELEMETRY: '1', NODE_ENV: 'production', CI: '1' }
await $`node_modules/.bin/expo prebuild --platform android --no-install`.cwd(workspace).env(env)

// Keep BuildConfig.DEBUG false and Metro disabled. Only the disposable sandbox needs run-as.
const android = join(workspace, 'android')
const manifest = Bun.file(join(android, 'app/src/main/AndroidManifest.xml'))
const text = await manifest.text()
assert(text.split('<application ').length === 2 && !text.includes('android:debuggable'), 'Check generated application manifest')
await Bun.write(manifest, text.replace('<application ', '<application tools:ignore="HardcodedDebugMode" android:debuggable="true" '))
await $`./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=4`.cwd(android).env(env)
console.log(`${android}/app/build/outputs/apk/release/app-release.apk (${revision})`)
