/**
 * Official Google AdMob configuration for SLive Android APK (PT Media Samudera Kepri).
 * Set ADMOB_TEST_MODE = false before building the final Google Play Store release APK.
 */
export const ADMOB_TEST_MODE = true;

export const ADMOB_APP_ID = 'ca-app-pub-9612998119666642~5835980600';
export const ADMOB_FORYOU_NATIVE_UNIT_ID = 'ca-app-pub-9612998119666642/4745039029';
export const ADMOB_UMKM_REWARDED_UNIT_ID = 'ca-app-pub-9612998119666642/2781220669';

export const ADMOB_CONFIG = {
  appId: ADMOB_APP_ID,
  testMode: ADMOB_TEST_MODE,
  units: {
    forYouNative: {
      name: 'SLive_ForYou_Native',
      adUnitId: ADMOB_FORYOU_NATIVE_UNIT_ID,
    },
    umkmRewarded: {
      name: 'SLive_UMKM_Rewarded',
      adUnitId: ADMOB_UMKM_REWARDED_UNIT_ID,
    },
  },
} as const;
