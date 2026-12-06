import {
  ADMOB_APP_ID,
  ADMOB_TEST_MODE,
  ADMOB_UMKM_REWARDED_UNIT_ID,
} from '../config/admobConfig';

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
  };
}

export interface RewardedAdResult {
  rewarded: boolean;
  mode: 'native' | 'web_fallback';
  adUnitId: string;
}

let admobInitialized = false;

export function isCapacitorNativePlatform(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const cap = (window as CapacitorWindow).Capacitor;
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export async function initializeAdMob(): Promise<boolean> {
  if (!isCapacitorNativePlatform()) {
    return false;
  }
  if (admobInitialized) {
    return true;
  }

  try {
    const { AdMob } = await import('@capacitor-community/admob');
    await AdMob.initialize({
      initializeForTesting: ADMOB_TEST_MODE,
    });
    admobInitialized = true;
    return true;
  } catch {
    return false;
  }
}

export async function showRewardVideoAd(): Promise<RewardedAdResult> {
  if (isCapacitorNativePlatform()) {
    try {
      await initializeAdMob();
      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.prepareRewardVideoAd({
        adId: ADMOB_UMKM_REWARDED_UNIT_ID,
        isTesting: ADMOB_TEST_MODE,
      });
      await AdMob.showRewardVideoAd({
        adId: ADMOB_UMKM_REWARDED_UNIT_ID,
      });
      return {
        rewarded: true,
        mode: 'native',
        adUnitId: ADMOB_UMKM_REWARDED_UNIT_ID,
      };
    } catch {
      // Fall through safely if native AdMob plugin cannot present in current runtime
    }
  }

  // Safe web/preview simulation fallback so browser builds never throw
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 900);
  });

  return {
    rewarded: true,
    mode: 'web_fallback',
    adUnitId: ADMOB_UMKM_REWARDED_UNIT_ID,
  };
}

export const ADMOB_DIAGNOSTIC_META = {
  appId: ADMOB_APP_ID,
  testMode: ADMOB_TEST_MODE,
  rewardedUnitId: ADMOB_UMKM_REWARDED_UNIT_ID,
} as const;
