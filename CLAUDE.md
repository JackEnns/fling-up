# FLING UP! project notes

Live site: https://playflingup.com (GitHub Pages, custom domain registered at Cloudflare; www redirects to the apex).
Every push to `main` deploys automatically through `.github/workflows/pages.yml` (GitHub Actions source). If a deploy fails with "No artifacts named github-pages", it's a GitHub hiccup: rerun it.

## The game
- Everything is in `index.html`: a single-file HTML5 canvas game with no build step. Fonts are Lilita One and Nunito from Google Fonts.
- One-thumb sky climber: pull back and release to fling the blob onto one-way platforms while a gloom rises from below.
- Modes:
  - **Daily Climb**: seeded tower, same for everyone, 3 tries a day, counted at run start. A themed world rotates each day, Gold Rush every Sunday.
  - **Endless**: classic world.
- Holiday events override the Daily world automatically, with 3x tokens and a limited character unlocked after 3 event days. Holidays: Christmas, New Year, Valentine's, St Patrick's, Easter, Halloween, and Canadian and US Thanksgiving.
- Economy:
  - Tokens are earned from height, milestones, the daily bonus and rank rewards.
  - Shop characters by tier: Common 1500, Rare 3500, Epic 6000, Legendary 9000, Mythic 15000.
  - Endless-run characters unlock at 25/50/100/250/500/1000 runs. A run only counts at 50m or higher, and this rule is hidden from players on purpose.
  - Comet unlocks with a 7-day Daily streak.
  - Ranks run from 150 to 2500 score (top rank is Fling Master). An earned rank is never taken away (`rankPaid`).
- Music and sound effects are generated in code with Web Audio. There's one music theme per holiday, and the crash sound plays a motif in the current theme's key.
- Settings: music, sound effects and vibration switches, How to play, Reset progress (tap twice). The game auto-pauses when the tab is hidden. There's no pause button on screen, because the owner didn't want one.
- The game always opens to the full menu. There's no first-launch-only "Play" screen; the owner didn't want it.
- `STORE=false` hides the "Get tokens" tab on the web. It's only for the future App Store build with real in-app purchases. Never fake purchases.
- Saves are kept in localStorage under the key `fling.v1`. Keep old saves loading: add migrations, never rename keys.

## Owner preferences
- Owner is non-technical and on a phone: give short step-by-step instructions with exact taps.
- Test changes before deploying (Playwright headless; use a local http server, because file:// URLs lose localStorage between loads in tests).
- Keep the game original: no copying of other games' names or art.

## Next up
**Agreed plan for keeping players hooked.** The owner picked these; wait for "build 3, 4, 5" before starting. No battle pass: the owner thinks it doesn't fit a small game.
- **Daily missions:** 3 tasks a day that reset at midnight, plus a bonus for finishing all 3. They can point at the other features.
- **Endless zones:** the sky changes with height (night, then space, then a secret zone), giving players something to brag about.
- **Character mastery:** level each character 1-10 by playing with it, unlocking color variants and titles.
- **Friends:** a Daily leaderboard, ghost races and a weekly crown. These come after Firebase accounts.
- Rejected for now: abilities, and upgrades that change gameplay.

1. **Accounts with Firebase** (owner is creating the project and will paste the `firebaseConfig`).
   - Plan: optional sign-in (Google + email), guest play first, guest progress merges into the account, cloud save in Firestore with security rules, a 13+ age confirmation, and a privacy policy page.
   - Add playflingup.com to Firebase Auth's authorized domains.
2. Later:
   - a "Report a bug" button
   - online leaderboards
   - a CrazyGames build with rewarded ads
   - an App Store version (Capacitor, real in-app purchases, haptics)
