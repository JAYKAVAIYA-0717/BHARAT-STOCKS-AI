import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bharatstocks.ai',
  appName: 'Bharat Stocks AI',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
