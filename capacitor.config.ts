import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.samuderakepri.slive',
  appName: 'SLive',
  webDir: 'dist',
  server: {
    url: 'https://live.smessaging.web.id',
    cleartext: false
  }
};

export default config;