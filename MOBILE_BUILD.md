# Mobile Application Build Guide: Android & iOS

M/S Dream Solutions is deployed as a dual-tier mobile experience:
1. **Tier 1: Progressive Web App (PWA)** – Zero-install web app installable directly from Safari (iOS) and Chrome (Android).
2. **Tier 2: Native App (Capacitor)** – Full store builds for Google Play Store and Apple App Store supporting continuous background GPS tracking with the screen off.

---

## 1. Understanding Browser vs Native Tracking
Be transparent with your technicians in the field:
- **In the Browser (PWA)**: Real-time GPS location tracking and geofencing functions while the phone screen is active and the Dream Solutions tab is open. Modern mobile browsers (iOS Safari and Android Chrome) intentionally restrict background location when the screen locks or the tab is closed.
- **In the Native App (Capacitor)**: The native application utilizes background location services, enabling attendance monitoring even when the phone is locked in the technician's pocket.

---

## 2. Progressive Web App (PWA) Installation

### For Android Phones:
1. Open Chrome and visit `https://yourdomain.com`.
2. A banner reading **"Install Dream Solutions App"** will appear at the bottom.
3. Tap **Install**. The app icon is added to the home screen and app drawer with standalone window display.

### For iPhones & iPads:
1. Open Safari and visit `https://yourdomain.com`.
2. Tap the **Share** button (the square with an upward arrow at the bottom).
3. Scroll down and tap **"Add to Home Screen"**.
4. Tap **Add** in the upper-right corner.
5. *Note for iOS 16.4+*: Real-time web push alerts require the app to be launched from the Home Screen.

---

## 3. Capacitor Native Mobile Build Setup

### Prerequisites
- Node.js 18+ and npm installed.
- **For Android**: Android Studio Hedgehog or newer with Android SDK 34+.
- **For iOS**: macOS with Xcode 15+ and CocoaPods installed (`sudo gem install cocoapods`).
- Developer Accounts:
  - Google Play Console Account ($25 one-time registration).
  - Apple Developer Program Account ($99/year).

---

## 4. Building the Android Native APK / AAB

1. Export the Next.js production build:
   ```bash
   npm run build
   ```
2. Initialize and sync Capacitor dependencies:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/camera @capacitor/geolocation @capacitor/push-notifications @capacitor/preferences
   npx cap add android
   npx cap sync android
   ```

3. Configure Android Permissions in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <!-- Camera permission for work snapshots and barcodes -->
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-feature android:name="android.hardware.camera" android:required="false" />

   <!-- Location permissions for on-site geofencing -->
   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
   <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
   <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />

   <!-- Push notifications -->
   <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
   ```

4. Open in Android Studio:
   ```bash
   npx cap open android
   ```
5. In Android Studio:
   - Connect a physical Android device or launch an emulator.
   - Run the app using the green **Play** button.
   - To build a release bundle for the Play Store, select **Build > Generate Signed Bundle / APK > Android App Bundle (.aab)**.
   - Create your release upload key and keystore.

---

## 5. Building the iOS Application

1. Add and sync the iOS platform:
   ```bash
   npx cap add ios
   npx cap sync ios
   ```

2. Configure iOS Permission Usage Descriptions in `ios/App/App/Info.plist`:
   ```xml
   <!-- Camera description -->
   <key>NSCameraUsageDescription</key>
   <string>Dream Solutions requires camera access to capture installation snapshots and scan equipment barcodes.</string>

   <!-- Location descriptions -->
   <key>NSLocationWhenInUseUsageDescription</key>
   <string>Dream Solutions requires location access to verify attendance inside assigned election and installation zones.</string>
   <key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
   <string>Background location is required to ensure field safety and verify on-site attendance during active shifts.</string>
   ```

3. Open in Xcode:
   ```bash
   npx cap open ios
   ```
4. In Xcode:
   - Select the `App` target.
   - Under **Signing & Capabilities**, select your Apple Developer Team and specify your Bundle Identifier (`com.dreamsolutions.app`).
   - Add **Background Modes** capability and check **Location updates** and **Remote notifications**.
   - Select your connected iPhone and click **Run**.
   - To publish to TestFlight or App Store: select **Product > Archive > Distribute App**.

---

## 6. Pre-Permission In-App Explanation Screens
Before triggering the system permission dialogs on both Android and iOS, the app displays a clear explanation screen:
- **Camera**: *"Dream Solutions uses your camera to record work commencement photos and scan equipment serial barcodes."*
- **Location**: *"Dream Solutions verifies that you are within the 50-meter perimeter of your assigned job site during active duty hours."*
- **Notifications**: *"Receive immediate job alerts, emergency instructions, and inventory notifications."*
