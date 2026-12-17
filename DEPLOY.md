# Put Bhai Kya Scene online (free)

This folder is the whole app. Any free static host can serve it as it is.
Once it's online, anyone can open the link on a phone and add it to the home
screen, where it opens full screen like an app and keeps working offline.

## Option A: GitHub Pages (recommended, works from a phone, can update itself daily)

You only need one free account, GitHub. You make the account and sign in yourself.

1. **Make a GitHub account** at github.com. *(Phone is fine.)*
2. **Make a new repository:** tap **+** then **New repository**. Name it
   `bhai-kya-scene`, pick **Public**, tick **Add a README file**, and tap
   **Create repository**. *(Phone is fine.)*
   Free GitHub Pages needs a public repository, so the app's files will be
   public. They hold nothing private, only the stories.
3. **Get the files in.** Either:
   - **Let Claude do it (easiest):** connect GitHub to Claude at
     https://claude.ai/connect-github and install the Claude GitHub App on this
     one repository at https://github.com/apps/claude/installations/select_target .
     Then tell Claude the repository is ready, and Claude uploads the files.
     This is also what lets the daily stories update by themselves. *(Phone is fine.)*
   - **Or upload them yourself:** unzip this folder (in the Files app, tap the
     zip), then in the repository tap **Add file**, **Upload files**, choose
     every file in the folder (the `tools` folder can stay out), and tap
     **Commit changes**. *(A computer is easier for this; a phone works.)*
4. **Turn on Pages:** in the repository open **Settings**, then **Pages**. Under
   **Build and deployment**, set **Source** to **Deploy from a branch**, the
   branch to **main** and the folder to **/ (root)**, then **Save**.
   *(Phone is fine; if Settings is hidden, use Safari's "Request Desktop Website".)*
5. **Wait a minute or two**, then open
   `https://YOUR-USERNAME.github.io/bhai-kya-scene/`.

## Option B: Netlify Drop (needs a computer, updates are by hand)

1. Unzip this folder on the computer.
2. Go to https://app.netlify.com/drop and sign up or log in.
3. Drag the whole unzipped folder onto the page.
4. You get a link like `https://something.netlify.app`. You can rename it in
   **Site configuration**.
5. To update it later, drag the new folder onto the site's **Deploys** page.

Vercel also works: import the GitHub repository from Option A at vercel.com,
choose **Other** as the framework, and deploy. It then redeploys whenever the
repository changes.

## Install it on a phone

- **iPhone:** open the link in **Safari**, tap **Share**, then **Add to Home Screen**,
  then **Add**. The app shows a small tip for this the first time.
- **Android:** open the link in Chrome and tap **Install** in the tip, or use the
  menu and **Add to Home screen**.

Things to know:
- The installed app keeps its own saved data (streak, settings, saved stories),
  separate from Safari.
- Open it once with internet so the stories and fonts are saved for offline use.
- With internet, every open fetches the newest edition; offline, it shows the
  last one it saved.
- Real push alerts would need a push server, which this free setup doesn't have.

## Daily fresh stories (for the daily run)

The daily run updates the claude.ai page. To keep the hosted app in step, the
run adds one step after it publishes, once the repository from Option A exists
and is connected to Claude:

1. Save the page's newest `index.html` (read it from the claude.ai page).
2. In a copy of this repository, run
   `python3 -I tools/make_pwa.py PAGE.html`
   It writes the app's `index.html` and gives `sw.js` a new cache name, so
   phones drop yesterday's copy.
3. Commit `index.html` and `sw.js` to `main`. GitHub Pages redeploys in about a
   minute, and installed apps show the new edition the next time they open
   with internet.

The script leaves the stories and translations as they are. It only adds the
app tags, the offline worker, the install tip and the reading add-on
(`tools/engage.css` and `tools/engage.js`: story teasers, "Up next", "More from"
the same state and quick reactions, all kept on the phone), and switches off live
translation through Claude, which works only inside claude.ai (the built-in
languages still work).
