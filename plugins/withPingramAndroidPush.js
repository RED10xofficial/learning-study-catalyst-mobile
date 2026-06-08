const { withMainApplication } = require('@expo/config-plugins');

const NOTIFICATION_API_IMPORT =
  'import com.notificationapi.notificationapi_android_sdk.NotificationApi';
const NOTIFICATION_API_INIT = 'NotificationApi.initialize(context = this)';

/**
 * Injects Pingram / NotificationAPI Android SDK init into MainApplication.kt.
 * Required for FCM push token registration on native builds (EAS / prebuild).
 */
function withPingramAndroidPush(config) {
  return withMainApplication(config, (mod) => {
    let contents = mod.modResults.contents;

    if (!contents.includes(NOTIFICATION_API_INIT)) {
      if (!contents.includes(NOTIFICATION_API_IMPORT)) {
        contents = contents.replace(
          /import expo\.modules\.ReactNativeHostWrapper\n/,
          `import expo.modules.ReactNativeHostWrapper\n\n${NOTIFICATION_API_IMPORT}\n`,
        );
      }

      contents = contents.replace(
        /(\s*)loadReactNative\(this\)/,
        `$1${NOTIFICATION_API_INIT}\n$1loadReactNative(this)`,
      );
    }

    mod.modResults.contents = contents;
    return mod;
  });
}

module.exports = withPingramAndroidPush;
