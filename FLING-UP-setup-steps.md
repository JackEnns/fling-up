# FLING UP! setup steps

## Part 1: Accounts (Firebase)

Do this on a computer if you can. A phone works too.

1. Go to **console.firebase.google.com** and sign in with your Google account.
2. Tap **Create a project** (or "Get started"), name it **fling-up**, and tap Continue.
3. When it asks about **Google Analytics**, turn it **off**, then tap **Create project**.
4. On the project home page, tap the **`</>`** button (Web app).
   - Nickname: **FLING UP web**
   - Leave "Also set up Firebase Hosting" **unchecked**
   - Tap **Register app**
5. You'll see a block of code that starts with `const firebaseConfig = {` and has lines like `apiKey`, `authDomain` and `projectId`.
   **Copy that whole block and paste it to Claude.** It's safe to share. It's meant to be public.

Then stop. Claude will tell you the next two buttons to turn on (sign-in and the save database).

## Part 2: Website address (DONE: playflingup.com)

Right now the site is **jackenns.github.io/fling-up**. To put the game's name in the address, use a free GitHub "organization" named after the game.

1. Go to **github.com/account/organizations/new** and choose the **Free** plan.
2. Organization name: try **flingup**. If it's taken, try **flingupgame** or **playflingup**.
   This name becomes the address, for example **flingup.github.io**.
3. Contact email: your email. "This organization belongs to": **My personal account**. Finish creating it.
4. Move the game into it: open **github.com/JackEnns/fling-up/settings**, scroll to the very bottom (Danger Zone), tap **Transfer**, and choose your new organization.
5. Tell Claude the organization name. Claude will rename the project, turn the website back on and give you the new link.

You'll also need to allow Claude on the new organization. Claude will send you the link when it's time.

**Even better later:** buy **flingup.com** (or similar) for about $10–15 a year. Then the address is just flingup.com, with no "github" in it.
