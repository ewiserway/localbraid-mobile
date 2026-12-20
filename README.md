# LocalBraid mobile apps

The App Store and Google Play apps for LocalBraid. This is a [Capacitor](https://capacitorjs.com) "shell": a small native app that opens the live LocalBraid site and adds what a website can't (app icon, splash screen, links that open in the app, push notifications, camera and microphone for Go Live).

- **Web changes need no store update.** Anything pushed to the web app (Lovable / `ewiserway/localbraid-booking-marketplace`) shows up in the app the next time it opens.
- **A new store build is needed only for native changes:** icon, splash, plugins, permissions, the app's address.
- **No keys in this repo.** Apple's `.p8` key, the Play service-account JSON and the Android upload keystore live only on Erika's Mac (and later in GitHub secrets). `.gitignore` blocks them.

| | |
|---|---|
| App name | LocalBraid |
| Bundle ID / package | iOS `com.mobiloud.LocalBraid` (the existing "LocalBraid" App Store listing from the old MobiLoud app; new build ships as version 2.0). Android `com.localbraid.app`. Both are permanent. |
| Loads | `https://localbraid.com` (set `APP_URL` to test another host) |
| Capacitor | 9.2 (needs Node 24+) |
| iOS minimum | 16.0 |

## What's in here

- `capacitor.config.ts`: app id, the address it loads, which domains stay inside the app (LocalBraid, Supabase, Stripe; everything else opens in the phone's browser), splash and status bar colors (charcoal `#282625`), and a user-agent tag `LocalBraidApp/1.0` so the site can tell it's in the app.
- `assets/`: icon and splash sources (from `public/brand/localbraid-app-icon.svg` in the web repo). `npm run assets` regenerates every size into `ios/` and `android/`.
- `ios/`, `android/`: the native projects. Camera, microphone and photo permission text is set (iOS `Info.plist`, Android manifest) so Go Live and photo uploads work. Android App Links for localbraid.com, www and beta are declared.
- `www/offline.html`: the "You're offline" screen.
- `fastlane/`: one-command uploads to TestFlight and the Play internal track, run on the Mac.
- `well-known/`: templates for the two files the web app must serve for links to open in the app (see Deep links).

## First build on the Mac (one time)

1. Install Xcode (Mac App Store) and Android Studio. Install [Homebrew](https://brew.sh) if `brew` isn't found (run the `echo`/`eval` lines it prints at the end), then `brew install node fastlane` (any Node 24 or newer). (Capacitor 9 uses Swift Package Manager, so no CocoaPods.)
2. `git clone` this repo, then `npm install` and `npx cap sync`.
3. **iOS:** `npm run ios` opens Xcode. Target **App** → Signing & Capabilities → pick your team. Add capabilities **Push Notifications** and **Associated Domains** (`applinks:localbraid.com`, `applinks:www.localbraid.com`, `applinks:beta.localbraid.com`). Run on a phone or simulator.
4. **Android:** `npm run android` opens Android Studio. Create the upload key once (Build → Generate Signed App Bundle → Create new), save it outside the repo, then create `android/keystore.properties`:
   ```
   storeFile=/Users/you/LocalBraidKeys/upload.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```
5. Copy `fastlane/env.example` to `fastlane/.env` and fill it in (App Store Connect API key from Users and Access → Integrations; Play service account from Play Console → Setup → API access).
6. Upload: `fastlane ios beta` (TestFlight) and `fastlane android beta` (Play internal testing, as a draft).

## Deep links

For a tapped localbraid.com link to open the app, the web app serves two files under `/.well-known/`:

- `apple-app-site-association`: served by the web app as a server route (`src/routes/[.]well-known.apple-app-site-association.ts`, team EVRLP399V6). The copy in `well-known/` here is the reference.
- `assetlinks.json`: still a template. It needs the SHA-256 fingerprints of the Play app signing key and the upload key (Play Console → Setup → App signing), then gets served the same way.

## Push notifications

The plugin is installed and the iOS capability is listed above, but nothing registers for push yet. Turning it on needs: a Firebase project for Android (`google-services.json` in `android/app/`), an APNs key (`.p8`) from the Apple developer account, a `device_tokens` table and sending from the existing notification outbox in Supabase. Recommended for v1: Apple often rejects apps that are "just a website" (guideline 4.2), and booking alerts on the lock screen are the strongest native feature LocalBraid has.

## Store-review notes for the web app

Things the web app should do when it sees `LocalBraidApp` in the user agent:

- **Hide "Continue with Google".** Google blocks its sign-in inside app web views (`disallowed_useragent`).
- **Hide plan upgrade / pricing purchase buttons.** Apple requires in-app purchase for digital subscriptions bought in the app (guideline 3.1.1). Braiders can still manage plans on the website.
- Account deletion (`/delete-account`, My account, Settings), blocking and reporting are already built (Apple 5.1.1(v), 1.2; Google Play account deletion policy).
- Before review: remove the sample content and demo banner, give reviewers a working demo login, and switch to the production domain.
