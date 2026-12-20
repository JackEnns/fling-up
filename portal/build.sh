#!/bin/bash
# Builds the CrazyGames version: portal/fling-up-crazygames.zip
# Differences from the website: CrazyGames SDK (ads, gameplay events), no PostHog,
# no outside sign-in, no challenge links (that button becomes "watch an ad for tokens").
set -e
cd "$(dirname "$0")/.."
B=$(mktemp -d)
cp -r fb privacy.html favicon.ico favicon.svg icon-180.png icon-192.png icon-512.png "$B"/
sed -e "s/const PORTAL='';/const PORTAL='cg';/" \
    -e "s/const POSTHOG_KEY='phc_[A-Za-z0-9]*'/const POSTHOG_KEY=''/" \
    -e 's#<head>#<head>\n<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>#' \
    -e '/rel="canonical"/d' -e '/rel="manifest"/d' index.html > "$B/index.html"
grep -q "const PORTAL='cg'" "$B/index.html"; grep -q "crazygames-sdk-v3" "$B/index.html"; grep -q "POSTHOG_KEY=''" "$B/index.html"
rm -f portal/fling-up-crazygames.zip
(cd "$B" && zip -qr - .) > portal/fling-up-crazygames.zip
rm -rf "$B"
echo "built portal/fling-up-crazygames.zip ($(du -h portal/fling-up-crazygames.zip | cut -f1))"
