# Android development build

Install Node.js, Android Studio with Android SDK Platform 36, and a compatible JDK. Open the `android/` folder in Android Studio to let it locate the SDK and finish Gradle setup.

From the repository root on Windows, run `npm.cmd ci` followed by `npm.cmd run android:build`.
The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk` when compilation succeeds.

To work in Android Studio, run `npm.cmd run android:sync` after changing web files, then build and run the `app` configuration on your connected phone.

The generated project currently packages the web planner. The Kotlin files in `native/android/` remain reference sources and are not yet registered or included in the generated app. Health Connect and home-screen widgets require additional native integration before they can be tested.
