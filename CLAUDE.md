# FLING UP! project notes

Live site: https://playflingup.com (GitHub Pages, custom domain registered at Cloudflare; www redirects to the apex).
Every push to `main` deploys automatically through `.github/workflows/pages.yml` (GitHub Actions source). If a deploy fails with "No artifacts named github-pages", it's a GitHub hiccup: rerun it.

## The game
- Everything is in `index.html`: a single-file HTML5 canvas game with no build step. Fonts are Lilita One and Nunito from Google Fonts.
- One-thumb sky climber: pull back and release to fling the blob onto one-way platforms while a gloom rises from below.
- Modes:
  - **Daily Climb**: seeded tower, same for everyone, 3 tries a day, counted at run start. A themed world rotates each day, Gold Rush every Sunday.
  - **Endless**: classic world. During a holiday event (v1.8.1) `endlessWorld()` gives it the holiday look only (bg, platforms, canes, items, ambient, glow; music already follows the date). It keeps zones and zone popups, but skips the ZFX plat/amb overrides (`W.hol`). There is no event progress and no token multiplier, which stay Daily-only to protect the economy. The menu subtitle shows e.g. 'christmas sky · 1x'.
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
- Analytics (v1.4): PostHog via a small built-in sender (`track()`, `anFlush()`, `POSTHOG_KEY`, empty = off). Anonymous ID in `fling.aid` (separate from the save). Players can opt out in Settings (`save.set.ana`). Events: session_start/end, run_start/end/left, mission_done, missions_all, progress (rank/mastery/zone), shop_buy, share, setting, report_sent, error. Privacy page: `privacy.html`. Tag links with `?s=source`.
- Online (v1.5, Firebase project `fling-up`, free Spark plan): SDK self-hosted in `/fb` (firebase-app, auth, firestore-lite 13.5.1; imports rewritten to `./firebase-app.js`). `ONLINE` flag, `FB_CFG`, `fbInit()` signs in anonymously ~1.2s after load. Usernames (`names/{lower}` reservations, `setName`, 13+ checkbox, bad-word filter), cloud save (`users/{uid}`: name, save JSON, at; `cloudPull`/`cloudPush` throttled 2 min + on hide; `mergeSave`: union/max, tokens summed when signing into an existing account), linking Google (popup) or email/password, daily leaderboard (`daily/{YYYY-MM-DD}/s/{uid}`: n, s, h, t; top 50 + own rank via count). All-time tab (v1.8, `lbTab`, `openBest`, `bestSubmit`): `best/{uid}` {n,s,h,t} with each named player's best score ever (save.best, h=save.bestH), submitted after every run and when the tab opens; permission errors are silent so the game works before the rules are published. Security rules live in `firestore-rules.txt` (owner pastes them into Firebase console → Firestore → Rules). Use `ONLINE=false` copies for regression tests so tests don't create real Firebase users; test online features with a test day (`LBDAY`) far in the future (e.g. 2099-01-01), never a near date (Dec 2026 test scores showed up on the real Dec 20 board), then delete test users/names.
- Friend challenges (v1.6): the end-screen **Challenge** button (`chShare`) shares a 1080x1920 score card PNG (`chMake`, drawn on canvas) plus a link `playflingup.com/?s=ch&vs=SCORE&h=M&m=d|e&d=DAY&k=CHAR&by=NAME`. Opening it (`chRead`) saves the dare in localStorage `fling.ch` (expires after 7 days; the name must pass `nameErr` or it shows 'A friend') and cleans the URL. Shown as a menu banner (`chBanner`, Accept/✕), a HUD badge (`chTick`, toast when passed) and an end-screen line (`chEnd`). Analytics event `challenge` with step open/accept/dismiss/beat, and `share` with what:'challenge'.
- Ghost (v1.7): every run records the player's position every 0.1s (`st.rec`, flat [x,y,...]). The best Daily try of the day is saved to localStorage `fling.gh` ({day,s,ch,r}) and replayed as a see-through 'BEST' ghost on later tries that day (`drawGhosts`, `ghostAt`). Endless towers are random, so there the ghost sits on the YOUR BEST line instead. Passing your best height just hides the Endless ghost (`st.bestH0`, `st.passed`); no pop-up, the owner found it too much.
- Delete account (v1.9, App Store rule): `#acDel` in the Account screen (signed-in only), tap twice. Needs a sign-in within the last ~5 min (else tells the player to sign out and back in). Deletes users/best/names docs and daily scores for days in save.daily, then `deleteUser`, then wipes the local save. `O.deleting` stops cloudPush meanwhile. The rules need `allow delete` on users, best and daily (in firestore-rules.txt).
- Account button (v1.7.2): the 👤 button in the home screen top bar (`#bMe`) opens the Account screen (`openAcc('menu')`); a pink dot shows until the player is signed in. The old account block in Settings (`#acct`) is hidden but kept in the DOM because `renderAcct` fills it. The owner wanted account access on the home screen, not in Settings.
- Portals (v1.9): `PORTAL` const ('' on the website, 'cg' in the CrazyGames build). `portal/build.sh` makes `portal/fling-up-crazygames.zip`: injects the CrazyGames SDK v3 script, PostHog off, hides sign-in/challenge/privacy link (`html.portal`, class `np`). `PT` adapter: gameplayStart/Stop (runs, pause), happytime (new best), midgame ad before each new run (`adThen`), rewarded ad on the end screen (the Challenge button slot) = +climb tokens once per run. `adOn` mutes audio during ads. Leaderboard stays on (anonymous Firebase). Covers + listing text in `portal/`. Rebuild the zip after every game change.
- Auto quality: if frames average over 24ms for 120 frames during play, the canvas pixel ratio cap (`DPRMAX`) steps down from 2.5 to as low as 1.5.
- Saves are kept in localStorage under the key `fling.v1`. Keep old saves loading: add migrations, never rename keys.

## Owner preferences
- Owner is non-technical and on a phone: give short step-by-step instructions with exact taps.
- Test changes before deploying (Playwright headless; use a local http server, because file:// URLs lose localStorage between loads in tests).
- Keep the game original: no copying of other games' names or art.

## Next up
- **Holiday pause (Dec 20, 2026, from the owner):** published games are paused over the holidays, so new portal launches wait until after the break.
The full plan with step-by-step instructions is in `CHECKLIST.md`: Report key, then PostHog analytics, then Poki (then CrazyGames), then TikTok. Firebase accounts are ON HOLD until analytics prove retention.

**Built:**
- **Daily missions:** 3 a day, the same for everyone, seeded by date (`MIS`, `misAdd`, `save.mis`). Rewards are 25/40/60 tokens, plus 75 for finishing all 3.
- **Endless zones:** Blue Sky 0, Sunset 150, Twilight 380, Night Sky 650, Outer Space 1000, Nebula 1500, and a secret zone, The Rift, at 2200. See `ZONES`/`ZFX` and `save.zone`. Endless only.
- **Character mastery:** levels from metres climbed with the character (`LV` thresholds, `save.mast`). Each level pays 20×level tokens. Gold style at Lv 5, Shadow at Lv 10 (`save.style`; tap the equipped character in the Shop to switch). Titles: Fan, Pro, Expert, Master.
- **Still to do:** friends features (a Daily leaderboard, ghost races, a weekly crown), after Firebase accounts. Rejected: gameplay abilities and upgrades, and a battle pass.

**Ideas backlog (saved for later; don't build until the owner asks):**
- **Sky Boxes (loot boxes with skins):**
  - Open with earned tokens or a free daily box. Contents are skins only, never gameplay power.
  - Draft odds: Common 60%, Rare 25%, Epic 10%, Legendary 4%, Mythic 1%. Always show the odds in-game.
  - Pity: guaranteed Epic or better within 10 boxes, Legendary or better within 40.
  - Duplicates turn back into tokens (about 30% of that rarity's shop price).
  - Draft prices: 800 tokens a box, about 1.5 boxes per day of average play.
  - Rules to follow:
    - Apple requires odds shown before purchase (guideline 3.1.1).
    - Belgium bans paid loot boxes; the Netherlands has also restricted them.
    - Many players are teens.
    - So: no real-money boxes. Use earned tokens only, and if paid, only buy tokens in the App Store build. Never box-only exclusives that can be bought with money.
- **Achievement skins (skill, not chance):**
  - Hit a goal in one run and earn a skin of a set rarity, for example:
    - 500 m in one run: Rare
    - 1000 m in one run: Epic
    - 20 PERFECTs in one run: Epic
    - x8 PERFECT chain: Legendary
    - Reaching The Rift (2200 m): Mythic
  - These are earned by playing, so they're the "brag" skins and can't be bought. Balance them using the Playwright and bot simulations (`sim.js` approach), so each goal is reachable by roughly: top 50% (Rare), top 15% (Epic), top 3% (Legendary), top 1% (Mythic).

1. **Accounts with Firebase**: BUILT in v1.5 (owner chose to do it early). Friends features next.
   - Plan: optional sign-in (Google + email), guest play first, guest progress merges into the account, cloud save in Firestore with security rules, a 13+ age confirmation, and a privacy policy page.
   - Add playflingup.com to Firebase Auth's authorized domains.
2. Later:
   - Report form is built (Web3Forms, `REPORT_KEY` in index.html; empty key = copy fallback). Owner still needs to paste the key.
   - online leaderboards
   - a CrazyGames build with rewarded ads
   - an App Store version (Capacitor, real in-app purchases, haptics)

## Second game: Cargo Margo (`/cargo-margo/`)
- Separate game, no shared code with FLING UP!. A weight guessing game with ONE mode (the owner rejected the daily, free play and "type a food" modes; they are in git history): tap the scene to drop things on Margo, a one-legged flamingo, then type what they weigh all together before the clock runs out.
- Rules in `game.js`: 5 rounds, up to 8 things each. n things = 100n points, 12+2n seconds from the first tap, and the guess must be within 55-6n % (never under 8%). Within 3% = full points, otherwise down to half; outside = splat, 0. Tuned by simulation so 4 to 6 things pays best; recheck if the numbers change.
- Each round is a weight class (`WCLASS`, `POOLS` in `things.js`: small stuff, heavy lifting, big and bulky, giants, ridiculous) so one huge thing never drowns out the rest. That is why the Eiffel Tower and the Titanic are left out.
- Units: metric (g, kg, tonnes) or US (oz, lb, US tons), on the menu and beside the number pad (`S.u`, `unit()`).
- Files, no build step: `items.js` + `items2.js` (100 drawn objects), `foods.js` (232 foods, shared `SHAPE`s), `things.js` (household things, the pools), `models.js` (drawings to low-poly 3D, `Bird`), `physics.js` (`Pile`, matter.js), `scene3d.js` (three.js worlds, camera, crash), `game.js` (rules, screens, Web Audio). Libraries self-hosted in `lib/`.
- The owner chose "3D toy world + ragdoll physics". Save key `margo.v1`; best score is `S.top`.
- Weights must stay realistic. Only about 20 were checked against sources (Dec 21, 2026); the rest are estimates still to check.
- Merging to `main` puts it live at playflingup.com/cargo-margo/. The camel theme and the name "Last Straw" were avoided on purpose (existing games use them).

## Third game: Poison Letter (`/poison-letter/`)
- The owner found Cargo Margo too complicated and chose this instead: Krillion-simple, a typing game with regret, a gamble and some skill. Keep it to one mode and two sentences of rules.
- Rules (`rules.js`): 5 questions ("Name a drink"), 30 s each. 5 letters are purple and score double (20, others 10); one of them is poison and the word then scores 0. Afterwards it shows the best common answer that was safe. Simulated over 1500 games: always safe about 300, always longest about 285, choosing well about 400, so skill wins. Recheck if the numbers change.
- The first game of the day is the daily (seeded by local date, same for everyone, answer saved before the animation plays); after that "Play again" gives random questions. Save key `poison.v1`.
- Files, no build step: `words.js` (generated: do not edit by hand), `rules.js`, `pond.js` (three.js pond, Gulp the frog, letter blocks), `game.js` (screens, keyboard, sound). To change answers edit `tools/common.txt` (common answers, used for "You could have said") and run `python3 tools/build.py <folder with WordNet data.noun>` (npm package `wordnet-db`). Unknown words cost nothing. WordNet's licence is in `tools/`.
- Merging to `main` puts it live at playflingup.com/poison-letter/.

## Fourth game: Dave's Asleep (`/daves-asleep/`)
- The owner found Poison Letter too much like Krillion, so this has no questions, no trivia and no daily: a pure typing game. A mouse steals from Dave, a sleeping dragon in a nightcap. Type the word to steal the treasure, freeze when his eyes open, tap Run to keep the gold.
- Rules in `game.js` (`RULE`): letters pay 10+2n gold (n = treasures so far), 5x while Dave stirs. A stir is a false alarm 35% of the time; otherwise his eyes open and any key after 0.15 s loses everything. Stirs get shorter and more frequent with each treasure. Typos only make him stir sooner. Run is blocked while he looks. Tuned by simulation: best time to run is about 9 treasures for slow typists, 11 average, 13 fast. Recheck if the numbers change.
- Files, no build step: `cave.js` (three.js cave, Dave, mouse, treasure models `KIND`, letter blocks), `game.js` (words `LOOT` = word, model, colour; screens, keyboard, sound). Save key `dave.v1`.
- Keep the panel background slightly see-through with rounded corners: a solid square one hid the top of the 3D picture in Chromium.
- Merging to `main` puts it live at playflingup.com/daves-asleep/.
