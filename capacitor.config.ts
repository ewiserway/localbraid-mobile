import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The app opens the live LocalBraid site. Web changes (Lovable / GitHub main) reach the app
 * without a store update; only native changes (icon, plugins, permissions) need a new build.
 *
 * APP_URL: https://localbraid.com (override to test, e.g. APP_URL=https://beta.localbraid.com).
 * Production builds need no APP_URL: npx cap sync
 */
const APP_URL = process.env.APP_URL ?? "https://localbraid.com";

const config: CapacitorConfig = {
  appId: "com.localbraid.app", // Android package name. iOS bundle ID is com.mobiloud.LocalBraid (set in Xcode) so it updates the existing App Store listing.
  appName: "LocalBraid",
  webDir: "www", // Offline fallback only; the app loads APP_URL.
  server: {
    url: APP_URL,
    cleartext: false,
    errorPath: "offline.html",
    // Pages allowed to open inside the app. Everything else opens in the phone's browser.
    allowNavigation: [
      "localbraid.com",
      "*.localbraid.com",
      "txqhgjpdujkammondqpc.supabase.co",
      "checkout.stripe.com",
      "connect.stripe.com",
      "*.stripe.com",
    ],
  },
  // Lets the site tell it's inside the app (hide Google sign-in and plan upgrades there; see README).
  appendUserAgent: "LocalBraidApp/1.0",
  backgroundColor: "#282625",
  ios: {
    contentInset: "never",
    limitsNavigationsToAppBoundDomains: false,
    scheme: "LocalBraid",
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: "#282625",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#282625",
      overlaysWebView: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
