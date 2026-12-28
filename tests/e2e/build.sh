#!/bin/sh
# Run from the repository root. Never change the package or manifest in the checkout.
set -eu
workspace=$(mktemp -d "${TMPDIR:-/tmp}/dyelry-e2e.XXXXXXXX")
revision=$(git rev-parse HEAD)
echo "Building $revision in $workspace"
git archive "$revision" | tar -x -C "$workspace"
cp -R node_modules "$workspace/"
cd "$workspace"
export EXPO_OFFLINE=1 EXPO_NO_TELEMETRY=1 NODE_ENV=production CI=1
python3 - <<'PY'
import json
from pathlib import Path
p = Path('app.json')
data = json.loads(p.read_text())
data['expo']['android']['package'] = 'com.ipdev.dyelry.e2e'
data['expo']['name'] = 'DYELry QA'
p.write_text(json.dumps(data))
PY
node_modules/.bin/expo prebuild --platform android --no-install
python3 - <<'PY'
from pathlib import Path
# Keep BuildConfig.DEBUG false and Metro disabled. Only the disposable sandbox needs run-as.
manifest = Path("android/app/src/main/AndroidManifest.xml")
text = manifest.read_text()
if text.count("<application ") != 1 or 'android:debuggable' in text:
    raise RuntimeError("Check generated application manifest")
manifest.write_text(text.replace("<application ", '<application tools:ignore="HardcodedDebugMode" android:debuggable="true" '))
PY
cd android
./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=4
echo "$PWD/app/build/outputs/apk/release/app-release.apk ($revision)"
