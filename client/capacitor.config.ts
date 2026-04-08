import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.merakiislove.omnisattva',
  appName: 'Omnisattva',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#F5F0E8',
  },
  android: {
    backgroundColor: '#F5F0E8',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2500,
      launchAutoHide: true,
      launchFadeOutDuration: 400,
      backgroundColor: '#F5F0E8',
      // Splash images: copy from client/public/splash/ into native projects
      // iOS:     Assets.xcassets/Splash.imageset/ (2732x2732)
      // Android: res/drawable[-*]/splash.png (see splash/android/)
      splashFullScreen: true,
      splashImmersive: true,
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
      iosSpinnerStyle: 'small',
      spinnerColor: '#6B8EAE',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#F5F0E8',
    },
  },
};

export default config;
