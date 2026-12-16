# Owl Hours for Android

The GitHub workflow compiles a debug APK and unsigned release bundle and runs Android lint. The Android shell bundles the adjacent docs directory at build time. It does not depend on a deployed website for journaling. Keep the extracted folder layout intact.

## Build

Use JDK 17, Gradle 8.13, Android SDK platform 36, Build Tools 35.0.0 and Platform Tools. Set ANDROID_HOME to your installed SDK. Open the android directory in Android Studio with a compatible local Gradle distribution or run these commands inside android with Gradle 8.13 on PATH.

    gradle --version
    gradle :app:lintDebug :app:assembleDebug :app:bundleRelease
    adb install -r app/build/outputs/apk/debug/app-debug.apk

The debug APK is for testing. The release AAB in app/build/outputs/bundle/release is unsigned. This source package includes no Gradle wrapper binary or signing key. A local installation can create a wrapper with gradle wrapper --gradle-version 8.13 --distribution-type bin. Verify the official Gradle distribution before use.

For store delivery use Build > Generate Signed Bundle or APK > Android App Bundle, select app and the release variant, and sign with the owner's upload key. Keep the keystore and passphrases outside source control. Confirm the application ID is available before registering it and increment versionCode on later releases.

## Content and account configuration

The Gradle asset root is ../docs. Include its public front-end files only. Assets must use relative URLs, external scripts packaged locally, no inline handlers, no eval and no third-party network resources. The Android document runs from https://appassets.androidplatform.net/assets/index.html. Skip service-worker registration for this host. Use a current Android System WebView. The system Back action follows browser history and otherwise exits.

The default WebView allowlist includes the dedicated Owl Hours Supabase origin and no other remote subresources. Optional sign-in and opt-in community actions require BOTH a configured web client with Supabase URL and publishable key AND the same project reference supplied to Gradle. Never place privileged keys in app assets. An example using a fictional reference is

    gradle :app:assembleDebug -PowlSupabaseRef=abcdefghijklmnopqrst

For Android Studio release signing, set owlSupabaseRef in the developer's user-level Gradle properties and rebuild. Allow the exact origin https://appassets.androidplatform.net in the backend CORS policy. Recheck any HTML CSP and email OTP templates before acceptance. Service roles and mail credentials stay on the server.

The native shell has no JavaScript interface and no filesystem permission. External HTTPS links open through the device's URL handler after a user gesture. The shell does not implement native blob downloads. If the web UI provides text export, use that path and keep copied records private. A separate browser installation does not share this app's local storage.

## Acceptance on real hardware

1. Install in airplane mode. Confirm the first-run advisory in English and Vietnamese, then complete a diary entry and revisit it after process death with local saving enabled. Check that a sample session cannot overwrite a personal entry.
2. Test compact and tablet widths, landscape, 200% text, TalkBack, switch navigation, magnification, reduced motion, keyboard opening, gesture navigation, cutouts and three-button navigation. Check readability of each chart without animation.
3. Verify source links leave the app, unknown navigation stays blocked and no data leaves the app when optional services are off. Check that alarms, account actions, reports and export controls describe the functionality actually available in this build.
4. For connected builds verify sign-in, invalid and expired codes, logout, consent withdrawal, low-count suppression and full account deletion. Independently confirm backend access controls and the server's data retention. Do not use real patient or participant records during QA.
5. Review the accessibility and security lint results and the Play pre-launch report before release. No Android builds or emulator tests were performed during source preparation.

## Platform references

- Android Gradle plugin 8.13 compatibility and JDK requirements, https://developer.android.com/build/releases/agp-8-13-0-release-notes
- Local content, https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
- AndroidX WebKit, https://developer.android.com/jetpack/androidx/releases/webkit
- Native bridge risks, https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges
- App signing, https://developer.android.com/studio/publish/app-signing
