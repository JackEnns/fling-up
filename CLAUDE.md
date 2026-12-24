# FLING UP! project notes

Live site: https://playflingup.com (GitHub Pages, custom domain registered at Cloudflare; www redirects to the apex).
Every push to `main` deploys automatically through `.github/workflows/pages.yml` (GitHub Actions source). If a deploy fails with "No artifacts named github-pages", it's a GitHub hiccup: start a fresh run (Actions → Deploy website → Run workflow). Re-running the failed one leaves a second upload behind and then fails with "Multiple artifacts".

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

# STREET STATIC (second game, in `surge/`)
3D cel-shaded street brawler: 8 fighters in a match, last one standing, 11 fighters to collect, one element each. Not linked from FLING UP and marked noindex. No build step: plain ES modules.
- **Files:** `js/data.js` (all names, numbers, prices, outfits), `js/map.js` (collision, bot paths), `js/game.js` (match rules and bots, no graphics), `js/rig.js` (fighters built and animated in code), `js/fx.js` (effects), `js/city.js` (arena), `js/view.js` (match events to visuals and sound), `js/audio.js` (generated music, recorded voices and effects), `js/main.js` (controls, HUD, menus, save). `js/three.js` is a trimmed three.js 0.188 bundle; fonts are self-hosted.
- **Core loop:** tap = light attack, hold = charged attack, Surge meter = big move, dash dodges. A KO steals that rival's element, and the charged attack becomes a fusion (15 in `FUSE`, plus 40 bonus ones in `MORE` for the newer elements, which never count toward the 15). Hydrants make puddles that can be electrified or frozen.
- **Fighters:** `CORE` = the first six (Slab 1500, Nix 3500, Zeph 7000 coins, the rest free). `CREW` = CORE plus four that are earned, never bought (`goal` in data.js, progress from `goal()` in meta.js): Reverb/sound 25 wins, Rivet/metal 150 KOs, Ooze/toxic rank Headliner, Murk/shadow Steel in ranked. Phase/moon is the final prize: four moon phases (`PHASES`), all 10 others, 15 fusions, 6 fighters at mastery 5, Chrome in ranked. The owner wants fighters slow to get and different, never stronger. Phase shows up as a rival in about 1 of 5 matches.
- **Adding a fighter or element:** EL, ICON, FIGHTERS, DRIPS (8 outfits), a feat in data.js; LEAD, light/heavy/surge in game.js; BASE/MAKE/TOP in rig.js; per-element maps in fx.js, view.js, audio.js and the aim map in main.js; the fighter list and `m` limit (10 per fighter) in `firestore-rules.txt`. Friend cards fall back to a first-six fighter if the published rules are older.
- **Arenas (`ARENAS` in map.js, `LOOK` in city.js):** block, market, roof. Each is one quarter spun four times. "Any place" changes arena every match; `curtain()` covers the rebuild. Scenery uses `BX`, which picks light plain boxes (`G.slab`) unless corners are round (r >= .12); keep it that way for phone speed (about 200k to 300k triangles a frame).
- **Holiday look:** `winter()` in city.js turns on snow and lit trees from Dec 15 to Jan 5. Looks only. Add `?snow` to preview it any time.
- **Modes:** solo, duo (4 teams of 2, `f.team`, `mates()`, `out()`, comeback after 7s while the partner is up and the light is still wide), twist (`TWISTS`, one rule per weekday, 100 coins for the first win each day), train (dummies, pays nothing, also lets players try locked fighters). Duos use their own power numbers (`duo` in data.js). At most 20 puddles at once, because only 20 can be drawn.
- **Daily gift:** `GIFTS` in meta.js, 7-day loop, missing a day never resets it. Claimed under the flag (Goals).
- **Share:** `card()` draws the result picture; the Share button only shows where `N.CAN` is true, because its link needs the live site. Icons and link preview are in `surge/img/`, plus `app.webmanifest`.
- **Grind (`js/meta.js`, no graphics, testable in Node):** `award()` runs once per match. Street rep (7 ranks, never drops), mastery per fighter (10 levels), 3 daily jobs seeded by date, 11 feats, and a 15-fusion book. 55 earned outfits in `DRIPS`: `m` mastery 3/6/10, `f` feat, `r` rank (Champion). Earned outfits can never be bought. 3D extras (wings, horns...) are `ACC` in rig.js.
- **Online (`js/online.js`):** shares the `fling-up` Firebase project with FLING UP but uses `ss_users/ss_names/ss_cards/ss_reqs/ss_friends` and a separate login session (app name `surge`). Only on playflingup.com, only starts once a player opens Account or Friends. `?emu` on localhost uses the Firebase emulator (project `demo-surge`), so tests never touch real users. Saves sync with read-merge-write against `surge.sync` (last cloud save seen). Deleting a Surge account keeps the login if that player has a FLING UP save. FLING UP's delete button does not remove `ss_` data. The rules are in `firestore-rules.txt` and must be published by the owner before any of this works.
- **Loading screen:** `#load` plus a small inline script in index.html (`LOAD(0..1)`, `LOADFAIL(text,retry)`). It copies the sideways rule from screen.js because it runs before the modules. If you add a file to `js/`, add it to the weights list `W` there.
- **Typing:** use `ask()`, an upright sheet outside `#app`, because the keyboard doesn't turn with the game.
- **Audio:** six tracks in `TRACKS` (menu, 3 match tracks, final, win), evened out with `LVL`; `render(name)` plays any track or sound into a buffer for checks. `View.vol()` also sets left/right position for the next sound.
- **Hearing it on iPhone:** `loud()` in audio.js asks for a 'playback' audio session so the side silent switch does not mute the game (older iPhones get a silent looping clip); with music at 0 it uses 'ambient' so the player's own music keeps going. `start()` runs on every finished tap and replaces a stuck audio engine.
- **Fighter voices:** real spoken clips, one mp3 per fighter in `snd/`, positions in `js/clips.js` (generated). Made with the free Kokoro voice model (Apache 2.0), then given character with ffmpeg; the script lines and settings are in `tools/voices/` (`v` voice blend, `s` speed, `l` lines, and the ffmpeg chain in fx.json). `say()` limits how many talk at once; `cast(ids)` loads a match's voices. Settings switch `save.set.voice`. A new fighter needs a file, a `VO` entry, and lines. The owner disliked code-made voices ("silly"); don't bring them back. They may want ElevenLabs voices later: the free plan doesn't cover commercial use.
- **Sound effects:** recorded CC0 clips (SFX Kit by Wyzowl) in `snd/fx.mp3`, layered by recipes in `REAL` (audio.js), evened out with `LV`. The code effects in `SFX` are only the backup until the file loads. The owner dislikes arcade or pixel-style sounds: no square waves.
- **KO list:** a red KO tag between the names, never an element icon (the old sound icon looked like a mute button).
- **Stats beside the name:** `ratio()` (W/L and K/D, one loss counts as one death) and `badge()` (ranked tier once they have played ranked, else street rank) in meta.js, shown on the home chip and the friends list. Friend cards carry `g` games and `p` ranked points; both need the latest rules, and older rules get the old card instead.
- **Economy:** coins from placing and KOs. Outfits are looks only. Levels (max +10%) and gear (about 5%) are small edges, and bots always get your level and gear count. No real-money purchases exist; never fake them. No loot boxes.
- **Save:** localStorage `surge.v1`. Add migrations, never rename keys.
- **Balance:** after changing fighter numbers run `node --experimental-default-type=module surge/tools/balance.mjs 0 600 block solo` (arena and mode are optional); every fighter should land near 12.5% in solo (tune `pow`) and 25% in duos (tune `duo`).
- **Always sideways (owner's request):** `js/screen.js` turns `#app` 90 degrees when a touch phone is upright or rotation-locked. Use `SCR.w/h`, `pt(e)` and `SCR.safe`, never `innerWidth`/`clientX`; in CSS use `var(--vw)`, `var(--st)` and the `.land/.short/.low` classes, not media queries or `vw`/`env()`.
- **Smooth movement:** fixed 60 steps a second with drawing blended between steps (`G.mark()`, `G.blend`, `f.rx/rz`). The camera follows velocity, not facing. Effects are pre-drawn in `View.warm()` to avoid first-use stutter. Keep freeze-frames very short; they read as lag.
- **Physics:** `js/debris.js` breaks speakers, hydrants and rock walls into real tumbling pieces (rigid boxes and discs, one shared mesh, own random numbers). Looks only: it must never touch game.js. Piece lists are in `PARTS`. Every fighter has a `mass` in data.js (about .78 to 1.5): heavy ones slide less when hit and push lighter ones aside, and a fighter knocked into another passes the push on. Being knocked hard into a wall bounces you back a little, with no extra damage (event `thud`).
- **Picture sharpness:** `Pace` in screen.js. Starts at 2.5x on phones. When slow it tries the lowest level once and goes straight back if that is not clearly faster, because iPhone Low Power Mode holds web games at 30 frames a second and lowering quality never helps there. Never go below 1.5x on phones. Floors are painted in 2048 units and stored `FINE` times sharper.
- **Ranked:** mode `rank`. Rules are in meta.js (`rankStart/rankStep/rankEnd`, save field `rk`), numbers in `TIERS/TOP/TRIAL` in data.js. Seven tiers from Chalk to Crown, three divisions of 100 RP each; Crown needs 4 wins in a 5-match trial. Gear and levels are off for everyone, and a last place is charged when the match starts, so quitting never helps. Harder tiers only make bots sharper (`sk`, `edge`), never stronger. Four seasons a year; a new one drops you 4.5 divisions. The owner wants Crown to be extremely hard, like the hardest rank in a big shooter: after changing bots or balance run `node --experimental-default-type=module surge/tools/ranked.mjs 60` and keep Crown out of reach for `great`. Separate from Rep, which never drops.
- **Own look (owner's request: less like Brawl Stars, but change little):** breakable boxes are street speakers (still `crate` in code and saves), the Surge button is a spray can filled with the element's paint, Goals is a flag. Avoid wooden boxes with glowing cubes, a round yellow super button, trophies, stars as currency and skull icons. Named Street Surge until Dec 24, 2026 (Surge is also a Brawl Stars character), then Street Fusion for a few hours (a toy company has a US filing for it, serial 99444918). The big move is still called Surge. The link `/surge/`, the save key `surge.v1`, the `ss_` collections and the Firebase app name `surge` keep the old word on purpose: never rename them, or players lose progress and links break. Do a proper trademark check before any store launch.
- **Locker:** `locker()` in main.js, opened from the home screen. Shows all 11 fighters, owned or not: description, health, speed, reach, damage, outfits, unlock and Try it. Damage numbers are `dmg` in data.js, measured by `node --experimental-default-type=module surge/tools/damage.mjs`; rerun and update them after changing attacks or `pow`.
- **Staying signed in:** Firebase keeps the login on the device; `surge.who` holds the account name so the Account screen can show it before connecting. Never show guest text while `N.known()` is still connecting.
- **App browsers:** Google refuses sign-in inside Snapchat, Instagram, TikTok and similar mini browsers (blank page). `inApp()` in online.js spots them and the Google button shows how to open Safari or Chrome instead. Email sign-in still works there.
- **Gotcha:** scrolling panels over the 3D canvas must not have a fully opaque background, or Chrome skips drawing the canvas behind them.
- **Next:** live at playflingup.com/surge/ and the Firestore rules are published. Owner still has to test Google sign-in for real. They want the App Store, then ads, then a paid server for live matches; rivals are bots for now.
