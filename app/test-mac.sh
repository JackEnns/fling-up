#!/bin/bash
# Builds the app on a Mac and checks it on a virtual iPhone. Nothing is sent to Apple. Results go to out/ in the repo.
# Used by .github/workflows/ios.yml and codemagic.yaml. Run from anywhere on a Mac with Xcode 26 or newer and Node 24.
set -eo pipefail
cd "$(dirname "$0")/.."; ROOT=$PWD; mkdir -p out
(cd app && npm ci && npm run sync)
xcodebuild -version
cd app/ios/App; P=(-project App.xcodeproj -scheme App -derivedDataPath build); SEE='error:|BUILD|FAILED'
xcodebuild "${P[@]}" -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' ARCHS="$(uname -m)" build 2>&1 | tee "$ROOT/out/build-test.log" | grep -E "$SEE"
xcodebuild "${P[@]}" -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build 2>&1 | tee "$ROOT/out/build-release.log" | grep -E "$SEE"
du -sh build/Build/Products/Release-iphoneos/App.app; plutil -p build/Build/Products/Release-iphoneos/App.app/Info.plist > "$ROOT/out/info.txt"
cd "$ROOT"
ID=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];L=[x for k in sorted(d) if 'iOS' in k for x in d[k] if 'iPhone' in x['name']];P=[x for x in L if 'Pro Max' in x['name']] or L;print(P[-1]['udid'])")
xcrun simctl boot "$ID" || true; xcrun simctl bootstatus "$ID" -b | tail -1
xcrun simctl install "$ID" app/ios/App/build/Build/Products/Debug-iphonesimulator/App.app
APP=com.playflingup.streetstatic
SIMCTL_CHILD_SELFTEST=$ROOT/app/selftest.js SIMCTL_CHILD_SELFTEST_OUT=$ROOT/out/result.txt xcrun simctl launch "$ID" $APP
sleep 1; xcrun simctl io "$ID" screenshot out/1-launch.png
for i in $(seq 60); do if [ -f out/result.txt ]; then break; fi; sleep 5; if [ "$i" = 6 ]; then xcrun simctl io "$ID" screenshot out/2-early.png; fi; done
xcrun simctl io "$ID" screenshot out/3-match.png
xcrun simctl spawn "$ID" log show --last 6m --style compact --predicate 'process == "App"' 2>/dev/null | grep -iE "error|fault|crash" | tail -40 > out/log.txt || true
xcrun simctl terminate "$ID" $APP || true; xcrun simctl launch "$ID" $APP; sleep 45; xcrun simctl io "$ID" screenshot out/4-menu.png
echo "===== RESULT ====="
if [ ! -f out/result.txt ]; then echo "FAIL the game never answered"; tail -20 out/log.txt; exit 1; fi
cat out/result.txt; echo
if grep -q FAIL out/result.txt; then exit 1; fi
echo "ALL PASSED"
