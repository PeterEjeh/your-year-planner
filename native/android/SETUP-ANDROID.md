# Android, Samsung Health & Firebase Sync Setup

This guide completes the native Samsung Galaxy build using the files already prepared in this repo.

## 1. Set up Firebase Firestore (Spark Free Tier — \$0/month)

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication → Sign-in method → Google**.
3. Enable **Firestore Database → Start in production mode**.
4. Paste these security rules so **only you** can read/write your planner:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
5. Register a **Web app** in Project Settings and copy its config JSON (`apiKey`, `authDomain`, `projectId`, `appId`, etc.).
6. Open **Your Year Planner → Settings → Connect Firebase**, paste the JSON, and click **Sign in with Google**.

## 2. Initialise the Capacitor Android Project

Requires Node.js + Android Studio:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
```

In `android/app/build.gradle`, add:
```gradle
implementation "androidx.health.connect:connect-client:1.1.0-alpha11"
implementation "androidx.glance:glance-appwidget:1.1.1"
implementation "androidx.glance:glance-material3:1.1.1"
```

## 3. Copy Native Plugin & Widgets

Copy the files from `native/android/` into your Android app package (`android/app/src/main/java/dev/youryearplanner/app/`):
- `HealthConnectPlugin.kt` (register in `MainActivity.kt` with `registerPlugin(HealthConnectPlugin::class.java)`)
- `TodayWidget.kt`, `HealthWidget.kt`, `JournalWidget.kt` (register their receivers in `AndroidManifest.xml`)

In `AndroidManifest.xml`, add the Health Connect read permissions:
```xml
<uses-permission android:name="android.permission.health.READ_STEPS" />
<uses-permission android:name="android.permission.health.READ_SLEEP" />
<uses-permission android:name="android.permission.health.READ_EXERCISE" />
```

## 4. Enable Samsung Health → Health Connect Sync on Your Phone

1. Open **Samsung Health → Settings → Health Connect**.
2. Toggle on **Steps**, **Sleep**, and **Workouts**.
3. Open Your Year Planner on your phone → **Settings → Sync Samsung Health**.

## 5. Self-Hosted Fonts (Optional Offline Polish)

To serve fonts 100% locally (zero CDN dependency), download `.woff2` files for **Fraunces**, **Figtree**, **DM Mono**, **Cormorant Garamond**, **Caveat**, and **Allura** into `app/fonts/` and replace the Google Fonts `<link>` in `index.html` with local `@font-face` rules.
