# Street Static on the App Store

## Store listing (ready to paste)
- **Name (30 max):** Street Static
- **Subtitle (30 max):** Steal elements. Last one wins.
- **Category:** Games, Action. Second: Games, Casual
- **Price:** Free
- **Keywords (100 max):** fighter,fight,arena,battle,royale,elements,fire,ice,lightning,offline,3d,duos,ranked,cartoon
- **Promo text (170 max):** 11 fighters, 11 elements, one street. Knock a rival out, steal their element and fuse it with yours.
- **Description:**

> Eight fighters drop into the street. One walks out.
>
> Every fighter in Street Static has an element. Knock someone out and you steal theirs, then your charged attack fuses the two. Fire and ice. Lightning and water. There are 55 fusions to find.
>
> - 11 fighters, each with their own element, moves and voice
> - Three places to fight: the block, the night market and the rooftops
> - Solo, duos, a new twist every day, and practice
> - Ranked, where gear and levels are off and only skill counts
> - Smash speakers, burst hydrants, then freeze or electrify the water
> - Earn over 50 outfits by playing
>
> Matches take about a minute and are played against computer rivals, so there is no waiting and you can play with no internet. Sign in only if you want to save your progress online and compare ranks with friends.
>
> No ads. Nothing to buy with real money.

- **Support URL:** https://playflingup.com/surge/support.html
- **Privacy URL:** https://playflingup.com/surge/privacy.html
- **Copyright:** 2026 and the seller's name

## Answers for Apple's forms
- **Age questions:** cartoon or fantasy violence: frequent. Everything else: none. No chat, no gambling, no loot boxes, no web browsing. Say yes to usernames made by players, if asked.
- **Made for Kids:** no
- **Encryption:** only standard HTTPS (already answered inside the app)
- **App privacy:** collects email, user ID, gameplay content and other user content (username, reports). All linked to the user, only for making the app work. No tracking.
- **Note to the reviewer:** "All rivals are computer controlled. The game works fully offline and without an account. Sign-in (Account, top of the home screen) only adds cloud saves and a friends list. Friends can be reported and blocked in Friends. Accounts can be deleted in Account." Also give a test email account.

## What the owner has to do, in order
1. Name check: owner is skipping the paid lawyer check (Dec 24, 2026). Free searches only.
2. Publish the newest `firestore-rules.txt` in Firebase.
3. Free Web3Forms key, so the support page can receive messages (`KEY` in surge/support.html).
4. Apple Developer Program, $99 US a year. Must be a legal adult, or a parent or guardian joins.
5. In App Store Connect: make the app (bundle ID `com.playflingup.streetstatic`), then make an API key with Admin access.
6. Put four secrets on GitHub (Settings, Secrets and variables, Actions): `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_ISSUER_ID`, `APPLE_KEY_P8`. Never in chat.
7. Turn on Apple in Firebase (Authentication, Sign-in method) with the bundle ID above, plus the Team ID and a Sign in with Apple key, so deleting an account also ends the Apple sign-in.
8. Optional Google button in the app: add an iOS app in Firebase with that bundle ID and put its client ID in `GOOGLE_IOS` (surge/js/native.js). Until then the button is hidden, and players who used Google on the website cannot reach that account in the app.
9. Run "Send app to TestFlight" on GitHub, test on a real iPhone, then submit.

## Before submitting, still to check
- Everything on a real iPhone: speed, sound on silent, vibration, thumbs near the edges, Sign in with Apple.
- Read the current App Review Guidelines again (1.2, 4.2, 4.8, 5.1.1).
- "Send app to TestFlight" has never been run, because it needs the Apple account.
