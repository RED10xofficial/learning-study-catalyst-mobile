# The Study Catalyst — Mobile (React Native / Expo)

Student app for iOS and Android, feature-parity with `learning-study-catalyst` (Vue web).

## Setup

```bash
cd mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_BASE_URL (e.g. http://localhost:8787) and EXPO_PUBLIC_R2_PUBLIC_URL

# If upgrading/downgrading Expo SDK, clear the lockfile first (avoids SDK 56 vs 54 conflicts):
rm -rf node_modules package-lock.json
npm install
npx expo install --fix
```

This project targets **Expo SDK 54** (`expo@~54`, `expo-router@~6.0.24`, `react@19.1.0`, `react-native@0.81.5`).

## Run

```bash
npm start
npm run ios      # iOS simulator
npm run android  # Android emulator
```

## Auth

Mobile sends `X-Client: native` so the API returns `refreshToken` in JSON (stored in SecureStore). The web app is unchanged and continues to use httpOnly cookies.

**Important:** The deployed API must include the native auth changes in `backend/src/modules/auth/auth.routes.ts`. If you only deployed an older backend, login will succeed on the server but the app will show an error because `refreshToken` is missing from the JSON response.

### Local backend (before deploy)

```bash
# From repo root, in another terminal:
cd backend && npm run dev   # or: npx wrangler dev

# mobile/.env
EXPO_PUBLIC_API_BASE_URL=http://localhost:8787
# On a physical device, use your machine LAN IP instead of localhost
```

Then restart Expo (`npm start`).

## Deep links

- `study-catalyst://reset-password?token=...` opens the reset password screen.

## Push notifications (Pingram)

Mobile push uses [Pingram](https://www.pingram.io/) (same provider as password-reset email). Pingram manages FCM/APNs tokens; the app registers via `@notificationapi/react-native` and the backend sends on admin **Publish** via `PINGRAM_API_KEY`.

### Pingram credentials (three different values)

| Dashboard label | Used for | Env var |
| --- | --- | --- |
| **API key** (`pingram_sk_…`) | Backend send (email + push) | `PINGRAM_API_KEY` (backend only) |
| **Public key** (`pingram_pk_…`) | Client-side Pingram REST calls | Not used by this app |
| **Client ID** (environment id) | Mobile SDK `NotificationAPI.setup()` | `EXPO_PUBLIC_PINGRAM_CLIENT_ID` |

The React Native SDK does **not** use the public key — it needs the **environment Client ID** (a short id like `t09jcwguy…`, not the `pingram_sk_` / `pingram_pk_` strings).

Pingram’s newer dashboard may only show API key + public key. The Client ID is still there; get it either way:

1. **From your secret API key** — decode the JWT payload (middle segment of `pingram_sk_…`); the `environmentId` field is the Client ID for that environment.
2. **From the API** — `GET https://api.eu.pingram.io/environments` with `Authorization: Bearer <PINGRAM_API_KEY>`; use `clientId` for the environment that matches your key (e.g. Production).

Use the **same environment** for backend API key and mobile Client ID (e.g. both Production, or both development).

### Mobile `.env`

```bash
EXPO_PUBLIC_PINGRAM_CLIENT_ID=your_environment_client_id   # e.g. Production clientId from /environments
EXPO_PUBLIC_PINGRAM_REGION=eu                              # match api.eu.pingram.io
```

### Firebase `google-services.json` (Android push)

1. [Firebase Console](https://console.firebase.google.com/) → create or open a project.
2. **Add app** → Android → package name **`com.studycatalyst.app`** (must match `app.config.ts`).
3. Download **`google-services.json`** and save as `mobile/google-services.json`.
4. Rebuild the APK (`npm run build:android`) — the file is wired via `android.googleServicesFile` in `app.config.ts`.

**EAS (optional):** if you do not commit the file, upload it as a file secret:

```bash
eas secret:create --scope project --type file --name GOOGLE_SERVICES_JSON --value ./google-services.json
```

### Pingram FCM credentials (API — new dashboard has no paste UI)

The Firebase **service account JSON** (Project settings → Service accounts → Generate new private key) goes to **Pingram**, not into the app. It is separate from `google-services.json`.

Older Pingram docs mention Settings → Push → paste JSON. The new dashboard often has **no FCM form**. Configure via API instead (`api.eu.pingram.io`):

```bash
# Save Firebase service account as ~/firebase-sa.json (do not commit)
export PINGRAM_API_KEY='pingram_sk_...'

jq -n --rawfile cfg ~/firebase-sa.json '{fcmConfig: $cfg}' | \
  curl -s -X PUT https://api.eu.pingram.io/settings/push/fcm \
    -H "Authorization: Bearer $PINGRAM_API_KEY" \
    -H "Content-Type: application/json" \
    -d @-

# Verify (should return fcmConfig, not "not found")
curl -s -H "Authorization: Bearer $PINGRAM_API_KEY" \
  https://api.eu.pingram.io/settings/push/fcm
```

**iOS (APN)** — same API pattern when you have Apple credentials:

```bash
curl -s -X PUT https://api.eu.pingram.io/settings/push/apn \
  -H "Authorization: Bearer $PINGRAM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "KeyId": "YOUR_KEY_ID",
    "TeamId": "YOUR_TEAM_ID",
    "Topic": "com.studycatalyst.app",
    "Key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
  }'
```

### Pingram — verify devices

After FCM is configured and you rebuild/install the APK, log in on a **physical device** and check **End Users** in Pingram (push does not work in iOS Simulator).

No notification type needs to be created in the dashboard. Pingram accepts inline content on `POST /send`; the backend passes `type: "student_alert"` plus `mobile_push.title` / `mobile_push.message` (same pattern as password-reset email with `type: "email_compose_preview"`). Pingram auto-creates the type on first send if it does not exist. Change the string in `backend/src/lib/pingram-push.ts` (`PUSH_TYPE`) only if you want a different label in Pingram logs.

### Native builds required

Push needs a **development or production build** (not Expo Go). After `npm install`, run `npx expo prebuild` or EAS Build so `@notificationapi/react-native` native code is linked.

**Android:** `NotificationApi.initialize()` is injected automatically by `./plugins/withPingramAndroidPush` on every `expo prebuild` / EAS build. After prebuild, verify:

```bash
grep NotificationApi android/app/src/main/java/com/studycatalyst/app/MainApplication.kt
```

See [Pingram React Native docs](https://www.pingram.io/docs/advanced/send-mobile-push/react-native).

## App icons

Source files (do not delete):

| File | Platform |
|------|----------|
| `assets/images/appstore.png` | iOS (1024×1024) |
| `assets/images/playstore.png` | Android (512×512 source; upscaled for adaptive icon) |

After replacing either file, regenerate derived assets:

```bash
npm run icons
```

## Production builds (EAS)

### One-time setup

```bash
cd mobile
npm install
npm run icons

# Log in to Expo
npx eas login

# Link this app to an Expo project (creates projectId in app config)
npx eas init

# Set production API URLs for cloud builds
npx eas secret:create --scope project --name EXPO_PUBLIC_API_BASE_URL --value https://YOUR_API_URL
npx eas secret:create --scope project --name EXPO_PUBLIC_R2_PUBLIC_URL --value https://YOUR_R2_URL
```

### Build

```bash
npm run build:ios       # App Store / TestFlight
npm run build:android   # Play Store / internal APK
npm run build:all       # Both platforms
```

Profiles in `eas.json`: `development`, `preview` (iOS simulator), `production` (auto-increments build number).

**iOS:** Apple Developer account required for device/App Store builds.  
**Android:** Google Play signing is managed by EAS on first build.
