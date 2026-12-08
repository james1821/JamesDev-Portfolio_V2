# Deployment

## 1. Create the Firebase project

1. [console.firebase.google.com](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Get started → Google** → enable → save.
3. **Build → Firestore Database → Create database** → production mode → pick a region.
4. **Build → Storage → Get started** → same region.

## 2. Collect the credentials

**Web config** → Project settings → General → Your apps → Web (`</>`). Copy the
six values into the `NUXT_PUBLIC_FIREBASE_*` variables.

**Service account** → Project settings → Service accounts → **Generate new
private key**. From the downloaded JSON take `client_email` and `private_key`
into `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`. `FIREBASE_PROJECT_ID`
is optional — the server falls back to `NUXT_PUBLIC_FIREBASE_PROJECT_ID` — and
only needs setting if the service account lives in a different project.

> Keep `FIREBASE_PRIVATE_KEY` wrapped in double quotes with its `\n` escapes
> intact. `server/utils/firebaseAdmin.ts` converts them back to real newlines.
> Delete the downloaded JSON once the values are in your host — it is a
> full-access credential.

## 3. Verify the build locally

Before deploying, confirm the project builds and the tests pass. The suite runs
without any Firebase credentials, since `/api/content` falls back to the bundled
starter content.

```bash
npm install
npm test
npm run build
```

## 4. Publish the security rules

Both rule files are in the repo root. Either paste them into the console
(Firestore → Rules, Storage → Rules) or use the CLI:

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # select your project
firebase deploy --only firestore:rules,storage:rules
```

**Publish these before you ever sign in.** Both rule files check
`request.auth.token.email` against a hardcoded address — open
`firestore.rules` and `storage.rules` and change `jamesespinosamark@gmail.com`
to your own Google account's email in both files before publishing. Without
published rules, Firestore starts in locked mode and every request is denied,
including your own.

## 5. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Nuxt is detected automatically; no build settings to change. Then add every
variable from `.env.example` under **Settings → Environment Variables**, for
Production, Preview and Development. Redeploy so the build picks them up.

### Cloudinary (uploaded images)

Copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`
from the Cloudinary dashboard into the host's environment variables. The secret
is server-only and is never sent to the browser.

Uploads do **not** pass through the server: the dashboard asks
`/api/upload/sign` for a signature (verified against your Firebase ID token),
then the browser posts the file straight to Cloudinary. That keeps image bytes
off your bandwidth and memory entirely. Firebase Storage is no longer used for
new uploads, though existing `firebasestorage.googleapis.com` URLs keep working.

### Netlify

Netlify runs the server build, not a static export. Use build command
`npm run build` and publish directory `.output/public`, with the Nitro server
functions taken from `.output/server` (the Netlify preset is selected by
`@nuxt/nitro` at build time). Add the environment variables under Site
configuration → Environment variables.

### Static hosting

If you want no server at all, `npm run generate` prerenders the public routes
into `.output/public` and remembers them for ISR-style revalidation. There is
then no `/api/content` at runtime, so the content baked in at build time is what
visitors see — you would need to redeploy after editing content. The dashboard
would be dead weight in this mode, since it is client-only and would have no
server-generated content to fall back on.

### Anywhere with Node

```bash
npm run build
node .output/server/index.mjs
```

Set the same variables in the process environment. The build output is a
standalone Nitro server with no runtime dependency on `node_modules`.

## 6. Authorise your domain

Firebase Authentication → Settings → **Authorised domains** → add your
production domain. Google sign-in fails silently without this, and it is the
single most common cause of a popup that opens and immediately closes.

## 7. Sign in

Visit `https://your-domain.com/admin` and sign in with the Google account you
put in `NUXT_PUBLIC_ADMIN_EMAIL` and both rule files. Any other account is
turned away automatically — there's no claiming step to race.

Then on the overview screen press **Import starter content** to populate
Firestore, and edit from there.

## Post-deploy checks

- [ ] `/` renders your content, not the starter fallback
- [ ] `/admin` refuses a Google account other than yours
- [ ] Uploading a JPG in Projects returns a `res.cloudinary.com` URL
- [ ] Replacing the resume changes every Resume button
- [ ] `/robots.txt` disallows `/admin`

## Transferring ownership

Update the email in `firestore.rules`, `storage.rules` and
`NUXT_PUBLIC_ADMIN_EMAIL`, then republish both rule files. All three must
match, or the new account will sign in but every write will be rejected.

## Optional: correcting the Git author email

Your existing 25 commits carry `jamesespinosamark.com` — missing its `@`, so
GitHub cannot link them to your account. The local repo is now configured
correctly, so **new** commits are fine.

Rewriting the old ones changes every commit SHA. Only do this if you are
comfortable force-pushing:

```bash
git filter-repo --email-callback '
  return b"jamesespinosamark@gmail.com" if email == b"jamesespinosamark.com" else email
'
git push --force-with-lease
```

If the repo is already shared or forked, leaving history alone is the safer choice.
