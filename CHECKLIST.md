# FLING UP! Master checklist

Who does what: **Jack** = founder (decides everything), **Claude** = building and code, **ChatGPT** = strategy review.
Tick a box by changing `[ ]` to `[x]`, or just tell Claude it's done.

Order: **1 → 2 → 3 → 4 → 5** now. **6–9 wait** until the numbers say go. The "Go when" lines are the decision gates.

## 🔖 Important links (bookmark these)
| What | Link | Used for |
|---|---|---|
| The game | playflingup.com | Playing and sharing |
| GitHub | github.com/JackEnns/fling-up | The game's code. Claude updates it here; every change goes live automatically |
| Cloudflare | dash.cloudflare.com | Your domain (playflingup.com): renewal, DNS records |
| Firebase | console.firebase.google.com/project/fling-up | Logins, usernames, cloud saves, leaderboard |
| Google Search Console | search.google.com/search-console | How people find the game on Google |
| Code galaxy (3D) | claude.ai/artifact/3g5G7UuAYWbwYo4JB1zeQh | The interactive 3D map of the game's code (private to you) |
| Web3Forms | web3forms.com | Problem reports to your Gmail (after step 1) |
| PostHog | us.posthog.com | Player stats (after step 2) |

**Keep these safe:**
- Turn on **auto-renew** for playflingup.com in Cloudflare (Domain Registration → Manage). If the domain expires, the game goes offline.
- Turn on **2-step verification** in GitHub and Cloudflare too (Settings → Security). Google already has it.
- Never share passwords, or the 2-step backup codes, with anyone, including Claude or ChatGPT.

---

## 🥊 STREET STATIC: do these soon (updated Dec 27, 2026)
Goal: App Store → ads → a paid server for live matches, and $1,000 a month online.

### A. Play the new version (5 min)
- [ ] Close the game completely, open **playflingup.com/surge/** again, Low Power Mode off
- [ ] Play one match in **Night Market**. Smooth or choppy?
- [ ] Listen to a few fighters (Locker → tap a fighter → Try it). Tell Claude any voice you don't like, by name

### B. Test the iPhone app on a free online Mac (10 min, then wait about 20)
- [ ] Safari → **codemagic.io** → sign in with **GitHub**. If it asks for a card, stop and tell Claude
- [ ] If fling-up is not in the list: **Add application** → **GitHub** → pick **fling-up** → any project type → **Finish**
- [ ] Open fling-up → **Start new build** → branch **main** → workflow **Test iPhone app** → **Start new build**
- [ ] When it ends, open the build, tap the step **Build and test on a virtual iPhone**, scroll to **RESULT** and screenshot it. Also send the pictures listed under Artifacts
- [ ] Claude fixes anything that failed

### C. First TikToks (15 min a day)
- [ ] Bio: `playflingup.com/surge`
- [ ] Control Center → **Screen Recording** → play one match → stop
- [ ] Trim to the best 7 to 15 seconds, one line of text at the start, post. One a day
- [ ] After a week, send Claude the view counts

### D. First paying customer (the $1,000 a month plan)
- [ ] Write down 10 small local businesses with no website or a bad one, and send Claude the types (barber, landscaper, cafe...)
- [ ] Claude builds one sample site
- [ ] Message or visit 5 a day and show the sample. Take payment before the site goes live

### E. Apple Developer account (only after B passes, about $119 CAD plus tax a year)
- [ ] Turn on two-factor for your Apple Account (Settings → your name → Sign-In & Security)
- [ ] App Store → get **Apple Developer** → Account → sign in → **Enroll Now** → **Individual**
- [ ] Use your legal name exactly as on your ID. That name shows on the App Store as the seller
- [ ] Take the photo of your ID, pay, wait for Apple's email. Then tell Claude, for the next steps in `app/APPSTORE.md`

### F. Dates to remember
- [ ] **Jan 15, 2027:** if Poki has not answered about FLING UP!, tell Claude and we send it to CrazyGames
- [ ] Cloudflare: auto-renew on for playflingup.com. GitHub and Cloudflare: 2-step sign-in on

---

## ✅ Already done
- [x] Game built: Daily Climb, Endless, zones, missions, mastery, shop, holidays, sound, settings
- [x] Live at **playflingup.com** (auto-updates on every change)
- [x] Fixed pages pulling down while aiming on phones, and made the Menu button sturdier
- [x] Report a problem form built (waiting on the key, step 1)
- [x] Friend challenges: score card image + "beat my score" links (Dec 18, overnight)
- [x] Full error check: all screens, phone sizes, broken saves, holidays (Dec 18, overnight)
- [x] Analytics LIVE in PostHog (Dec 18)
- [x] Accounts, usernames, cloud save and the daily leaderboard (Firebase) built and live
- [x] Google Search Console set up and sitemap submitted

---

## 1. Report a problem: turn it on (Jack, 2 min)
- [x] Open **Safari** → go to **web3forms.com**
- [x] Tap **Create your Access Key** → type your Gmail → tap **Create Access Key**
  - It should only ask for an email. **If it asks for a card, stop and tell Claude.**
- [x] Open **Gmail** → find the Web3Forms email (check Spam/Promotions)
- [x] Hold on the long code → **Copy** → paste it to Claude
- [x] Claude adds it and updates the game
- [x] Jack: in the game, tap **Settings → Report a problem**, send "test", then check Gmail

## 2. Analytics with PostHog — DONE (Dec 18)
**Why:** right now there is zero player data. This shows visits, runs, Daily vs Endless, and Day 1/7/30 retention.

Jack:
- [x] Safari → **posthog.com** → **Get started - free**
- [x] Sign up with your Gmail. Choose **US Cloud** when asked.
- [x] **Don't add a card.** The free plan is 1 million events a month. With no card, you can't be charged.
- [x] If it asks what you're building: pick **Product analytics** and skip the install steps
- [x] Go to **Settings → Project** and turn on **Discard client IP data**
- [x] On the same page, copy the **Project API key** (starts with `phc_`) → paste it to Claude. It's safe to share.
- [x] Tell Claude to ask for access to PostHog's site so Claude can check the data arrives (you'll get an approve button)

Claude:
- [x] Add the tracking code (~2 KB): sessions, runs, missions, rank/mastery/zones, shop, session length, errors
- [x] Add a **"Share anonymous stats"** switch in Settings (on by default)
- [x] Add a privacy page at **playflingup.com/privacy**
- [x] Test it: correct events, nothing sent when the switch is off, game unaffected if PostHog is down, old tests still pass
- [x] Update the game (version 1.4)
- [x] Jack plays 2 runs on his phone. Claude confirms the events arrived.
- [x] Claude builds the dashboard: funnel (visit → start → first run → return), D1/D7/D30 retention, Daily vs Endless, run length, where players quit

Use tagged links everywhere so we know where players come from:
- TikTok bio: `playflingup.com/?s=tiktok`
- Instagram: `playflingup.com/?s=ig`
- Texting friends: `playflingup.com/?s=friends`

> **Note (Dec 20, 2026, from Jack):** published games are paused over the holidays, so no new games go live until the break ends. Submit now and expect review or launch after the holidays.

## 3. Poki application (Jack + Claude)
- [x] **SUBMITTED Dec 20, 2026** at developers.poki.com (link playflingup.com, engine 'AI/Claude/ChatGPT', 3 gameplay screenshots, said only on our own site). Waiting for a reply. If there's no answer by about Jan 15, 2027, submit the CrazyGames zip (playflingup.com/portal).
**Why first:** biggest web game site. They usually want **web-only exclusivity for 5 years** (app stores are still allowed). If we go to CrazyGames first, a Poki deal is probably off the table.
**Decision for Jack first:** OK with Poki being the only *website* (besides ours) for 5 years? Ask Poki whether playflingup.com can stay up.

- [ ] Claude: make a 30-second gameplay video and screenshots
- [ ] Jack: Safari → **developers.poki.com** (or sdk.poki.com) → apply / sign up with your Gmail
  - If it says closed beta or waitlist: join it and tell Claude
- [ ] Jack: fill in the game name **FLING UP!**, link **playflingup.com**, and the video. Claude writes the description for you to paste.
- [ ] Wait up to ~3 weeks. **If no or no answer → go to step 4.**
- [ ] If yes: Claude builds the Poki version (their SDK, Poki ads; PostHog off unless Poki approves it)

## 4. CrazyGames submission (only if Poki says no or doesn't answer)
- [ ] Jack: Safari → **developer.crazygames.com** → sign up
- [ ] Jack: ask their support: *"Do you require exclusivity? Is a first-on-CrazyGames revenue bonus available?"*
- [x] Claude: CrazyGames build DONE (v1.9): playflingup.com/portal has the zip, covers and listing text. Was:
  - their SDK
  - their ads (rewarded only at first)
  - no outside links except privacy
  - a zip file of the game
- [ ] Claude: make the cover images and description
- [ ] Jack: tap **Submit game** → upload the zip and images Claude gives you
- [ ] They test it with real players first ("Basic Launch"). If it does well, they move it to Full Launch.

## 5. TikTok content plan (Jack posts, Claude helps)
- [ ] Jack: make a TikTok account called **flingup** or **playflingup**. Put `playflingup.com/?s=tiktok` in the bio.
- [ ] Record: iPhone **Control Center → Screen Recording**, then play
- [ ] Post **1 a day** for 3 weeks, 7–15 seconds each. Rotate these 5 types:
  1. **PERFECT chain**: x5+ chain, sound on
  2. **Close call**: the gloom almost catches you
  3. **Fail**: a funny miss at a high score
  4. **Challenge**: "Beat my 412m on today's Daily" (everyone gets the same tower, so friends can actually try it)
  5. **New stuff**: holiday world, new character, reaching The Rift
- [ ] First second = the hook (text on screen like "this is impossible"). Use trending sounds.
- [ ] Every week, check which type got the most views and make more of those
- [ ] Claude (later): a "save clip" button on the end screen to make recording easy

---

## ⏸ Waiting for numbers

## 6. Firebase accounts and cloud save (DONE, built early at Jack's request)
**Go when:** analytics show Day 7 retention is decent (about 10%+) **and** ~500+ players. Or when many players report lost progress (Safari deletes saves after 7 days away).
**Why wait:** sign-up screens scare off new players before we know they like the game.

Jack (when it's time):
- [ ] Safari → **console.firebase.google.com** → sign in with Gmail
- [ ] **Create a project** → name it `fling-up`
- [ ] When it asks about **Google Analytics → turn it OFF** (we use PostHog, and Poki blocks Google)
- [ ] On the project page, tap the **web icon `</>`** → nickname `web` → **Register app**
- [ ] Copy the whole `firebaseConfig { ... }` block → paste to Claude (it's safe to share)
- [ ] Left menu → **Build → Authentication → Get started** → turn on **Google** and **Email/Password**
- [ ] Authentication → **Settings → Authorized domains → Add domain** → `playflingup.com`
- [ ] Left menu → **Build → Firestore Database → Create database** → pick a US location → **Production mode**
- [ ] The free plan is enough. Don't upgrade to the paid "Blaze" plan unless Claude says it's needed.

Claude:
- [ ] Optional sign-in (play as guest first, always)
- [ ] Guest progress moves into the account automatically
- [ ] Cloud save with security rules (players can only read and write their own save)
- [ ] 13+ age check, privacy page update
- [ ] Test sign-in, merging, offline play, and that old saves still load

## 7. Friends features (after Firebase)
**Go when:** step 6 is done.
- [ ] Daily leaderboard (everyone gets the same tower, so it's fair)
- [ ] Usernames with a bad-word filter
- [ ] Ghost races: race a friend's best run
- [ ] Weekly crown for the top player
- Measure: do players who add friends come back more? (PostHog)

## 8. Money (keep it gentle)
**Go when:** we have real player numbers and good retention. Retention comes first.
- [ ] Rewarded ads only at first, through the Poki or CrazyGames SDK. Example: watch an ad → revive once, or double tokens.
- [ ] Interstitial ads only if needed, at most every few runs, never in the first runs of a session
- [ ] No personalized ads for minors
- [ ] Check revenue per 1,000 players in the portal dashboard before changing anything

## 9. App Store / Google Play version
**Go when:** web numbers prove people come back (good D7/D30).
**Costs:** Apple Developer Program **$99/year**, Google Play **$25 one time**.
- [ ] Jack: sign up for Apple Developer (developer.apple.com/programs) and Google Play Console (play.google.com/console). An adult's name and card are needed.
- [ ] Claude: wrap the game as an app (Capacitor), with real in-app purchases (the **Get tokens** tab is already built and hidden), haptics, and rewarded ads
- [ ] Claude: app icon, screenshots, store description, privacy details
- [ ] Jack: submit for review (Claude gives exact steps then)

---

## 💡 Saved ideas (don't build until Jack says)
- **Sky Boxes:** loot boxes with skins, opened only with tokens earned by playing, odds always shown, a guaranteed rare after a few boxes (no money boxes, because of the law and Apple's rules)
- **Achievement skins:** e.g. 1000m in one run = Epic skin, reaching The Rift = Mythic
- **Bing Webmaster Tools:** bing.com/webmasters → Import from Google Search Console (2 min)

## Running costs right now
- Domain playflingup.com: about **$11/year** (Cloudflare)
- Everything else (GitHub, Web3Forms, PostHog, Firebase free plan): **$0**
