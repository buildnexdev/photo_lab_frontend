import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { StatusBar, Style } from '@capacitor/status-bar';

export const isNativeApp = () => Capacitor.isNativePlatform();

/** Status bar, keyboard, and Android back button for the wrapped studio app. */
export async function bootNative() {
    if (!isNativeApp()) return;
    document.documentElement.classList.add('is-native-app');
    try {
        await StatusBar.setBackgroundColor({ color: '#141416' });
        await StatusBar.setStyle({ style: Style.Dark });
    } catch {
        // Browser / web preview has no status bar plugin.
    }
    try {
        // Do not shrink the WebView on each keystroke — that dismisses the keyboard.
        await Keyboard.setResizeMode({ mode: KeyboardResize.None });
    } catch {
        // Keyboard plugin is native-only.
    }
    void CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack || window.history.length > 1) window.history.back();
        else void CapApp.exitApp();
    });
}
