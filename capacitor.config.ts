import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'in.buildnexdev.studio',
    appName: 'Buildnex Studio',
    webDir: 'dist',
    server: {
        androidScheme: 'https',
        iosScheme: 'https',
        hostname: 'localhost',
    },
    plugins: {
        SplashScreen: {
            launchAutoHide: true,
            backgroundColor: '#141416',
        },
        Keyboard: {
            resize: 'none',
            resizeOnFullScreen: true,
        },
        StatusBar: {
            style: 'DARK',
            backgroundColor: '#141416',
        },
    },
};

export default config;
