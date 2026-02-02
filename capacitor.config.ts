import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lifelab.app',
  appName: 'Life Regulation Lab',
  webDir: 'dist/public',
  server: {
    url: 'https://YOUR-CLOUDFLARE-URL.pages.dev',
    cleartext: false,
  },
};

export default config;
