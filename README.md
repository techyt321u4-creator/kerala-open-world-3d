# KERALA OPEN WORLD 3D (കേരള ഓപ്പൺ വേൾഡ് 3D)

A realistic 3D open-world driving simulator based on **Kerala, India**, built with HTML5, CSS3, JavaScript (ES Modules), and Three.js.

## Features
- **All 14 Districts of Kerala**: Thiruvananthapuram, Kollam, Pathanamthitta, Alappuzha, Kottayam, Idukki, Ernakulam, Thrissur, Palakkad, Malappuram, Kozhikode, Wayanad, Kannur, and Kasaragod.
- **16 Drivable 3D Kerala Vehicles**: KSRTC Ordinary (ആനവണ്ടി), KSRTC Super Fast, KSRTC Swift AC, Private Kerala Bus, Tourist Bus, Car/SUV, Hill Jeep 4x4, Motorcycle/Scooter, Auto Rickshaw, Goods Lorry, Tipper Truck, Pickup Van, Paddy Tractor, 108 Ambulance, Fire Engine, and Kerala Police Patrol.
- **Open-World Gameplay**: Free driving, Passenger pickup/drop, Bus routes, Truck delivery, Taxi, Bike exploration, Emergency dispatch, AI left-hand traffic, pedestrians, Day/Night cycle, Sunny/Monsoon Rain/Hill Fog weather.
- **Malayalam & English UI**: Full Malayalam interface (`കളി ആരംഭിക്കുക`, `വാഹനം തിരഞ്ഞെടുക്കുക`, `മാപ്പ്`, `ഗാരേജ്`, `യാത്ര ആരംഭിക്കുക`, `ക്രമീകരണങ്ങൾ`, `തിരികെ പോകുക`) + Malayalam highway & district signboards.
- **3 Camera Modes**: 3rd-Person Chase, 1st-Person Cockpit (with steering wheel, dashboard & mirrors), and Hood Cam.
- **Mobile & Desktop Controls**: Interactive touch steering wheel, Left/Right buttons, Accelerator, Brake, Reverse, Handbrake, Horn, Headlights, Indicators, and Keyboard (`WASD`/Arrows, `Space`, `C`, `H`, `L`, `R`, `Q`/`E`, `F`).

---

## Step-by-Step Instructions to Run on Android

### Option 1: Run Directly in Android Chrome (PWA Fullscreen — Easiest)
1. Host the `kerala-open-world-3d` folder over HTTP/HTTPS (Three.js ES modules require a web server, not `file://`):
   - On your PC (same Wi-Fi as your Android phone):
     ```bash
     cd kerala-open-world-3d
     python3 -m http.server 8080
     ```
   - Find your PC's local IP address (e.g., `192.168.1.25`).
2. Open **Google Chrome** on your Android phone and go to:
   `http://192.168.1.25:8080`
3. Tap the **Chrome menu (⋮) → "Add to Home screen" / "Install app"**.
4. Launch **Kerala Open World 3D** from your Android home screen for full-screen landscape play!

### Option 2: Run Offline Directly on Android (Using Termux)
1. Install **Termux** on Android.
2. Copy the `kerala-open-world-3d` folder to `/sdcard/kerala-open-world-3d`.
3. In Termux, run:
   ```bash
   pkg install python -y
   cd /sdcard/kerala-open-world-3d
   python -m http.server 8080
   ```
4. Open `http://localhost:8080` in Android Chrome.

### Option 3: Package as an Android APK (Using Capacitor)
1. Install Node.js on your computer, then in a new folder:
   ```bash
   npm init -y
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init "Kerala Open World 3D" "com.kerala.openworld3d" --web-dir=../kerala-open-world-3d
   npx cap add android
   npx cap copy android
   npx cap open android
   ```
2. In **Android Studio**, click **Build → Build Bundle(s) / APK(s) → Build APK(s)** and install the generated `.apk` on any Android device.
