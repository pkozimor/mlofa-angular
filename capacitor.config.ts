import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mlofa.app',
  appName: 'MLOFA',
  webDir: 'dist/mlofa-angular/browser',

  server: {
    // PRODUCTION: wskazuje na nginx (ten sam co web)
    // DEVELOPMENT: możesz użyć localhost lub live reload
    url: process.env.NODE_ENV === 'production'
      ? 'https://mlofa.com'  // Produkcja: nginx serwuje Angular + proxy /api
      : undefined,            // Development: używa lokalnych plików

    cleartext: true,          // Pozwala na HTTP w dev (localhost)
  },

  android: {
    allowMixedContent: true,  // Tylko dla dev! W prod wyłącz.
  },

  ios: {
    contentInset: 'automatic',
  },
};

export default config;

