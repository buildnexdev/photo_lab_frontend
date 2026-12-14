# Studio phone app (Android + iOS)

The phone app is the **same** studio website (login, dashboard, client pages, galleries, WhatsApp share) on the **same** live API. Android and iOS share that one project.

App id: `in.buildnexdev.studio`  
App name: **Buildnex Studio**  
API: `https://studio-api.buildnexdev.in`

## 1. Home screen (no install file)

On the phone, open `https://studio.buildnexdev.in`:

- **Android Chrome:** menu → **Add to Home screen**
- **iPhone Safari:** Share → **Add to Home Screen**

## 2. Android APK (this Windows PC)

Needs [Android Studio](https://developer.android.com/studio).

```bash
cd photo_lab_frontend
npm install
npm run mobile:android
```

In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Install the APK on Android phones.

## 3. iPhone / iPad (needs a Mac)

Apple only allows iOS apps to be compiled on a Mac with **Xcode**. This Windows PC can hold the iOS project, but the IPA must be built on a Mac.

On the Mac:

1. Copy or clone this `photo_lab_frontend` folder.
2. Install Xcode from the Mac App Store and open it once to accept the license.
3. Install CocoaPods if Xcode asks (`sudo gem install cocoapods`).
4. In Terminal:

```bash
cd photo_lab_frontend
npm install
npm run mobile:ios
```

That opens Xcode.

5. In Xcode, select the **App** target → **Signing & Capabilities**.
6. Choose the client’s **Apple ID / Team** (they need a free Apple ID for their own iPhone, or a paid Apple Developer account to send TestFlight / App Store).
7. Plug in the iPhone, pick it as the run destination, press **Run**.

To send it to the client without a cable:

- Paid Apple Developer ($99/year): **Product → Archive** → upload to **TestFlight**, invite the client’s Apple ID.
- Free Apple ID: the app only installs on devices registered in Xcode and expires after 7 days.

## After website changes

```bash
npm run mobile:build
```

Then open Android Studio and/or Xcode again so both apps pick up the new screens.

`mobile:ios` will fail on this Windows machine (`cap open ios` needs macOS). That is expected. Copy the repo to a Mac and run the iOS commands there.

## Codemagic iOS (no Mac)

The website build already works. The IPA fails until Apple signing is connected.

1. Enrol in [Apple Developer Program](https://developer.apple.com/programs/) ($99 / year). A free Apple ID is not enough to send an IPA to a client.
2. In Apple Developer → **Identifiers**, create an App ID: `in.buildnexdev.studio`.
3. In [App Store Connect](https://appstoreconnect.apple.com) → **Users and Access** → **Integrations** → **App Store Connect API**, create a key with Admin or App Manager. Download the `.p8` file (once).
4. In Codemagic → team **Integrations** → **App Store Connect**, upload:
   - Issuer ID
   - Key ID
   - `.p8` file
5. Push the latest `codemagic.yaml` and run **iOS (Buildnex Studio)** again.

Codemagic will then fetch a provisioning profile and the **Build IPA** step can succeed. After that, enable **TestFlight** publishing and invite the client’s Apple ID.
