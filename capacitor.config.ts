// Ready for Android & iOS packaging via Capacitor:
// 1. npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
// 2. npm run build
// 3. npx cap add android && npx cap add ios && npx cap sync
export default {
  appId: 'com.prismarift.game',
  appName: 'Prisma Rift',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};
