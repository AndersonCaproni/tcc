import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

function isInstalled() {
    if (!isWeb) return true;

    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true
    );
}

export function useCanInstall() {
    const [installed, setInstalled] = useState(isInstalled);

    useEffect(() => {
        if (!isWeb) return;

        const media = window.matchMedia('(display-mode: standalone)');
        const sync = () => setInstalled(isInstalled());
        const onInstalled = () => setInstalled(true);

        if (media.addEventListener) media.addEventListener('change', sync);
        else media.addListener(sync);
        window.addEventListener('appinstalled', onInstalled);

        sync();

        return () => {
            if (media.removeEventListener) media.removeEventListener('change', sync);
            else media.removeListener(sync);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    return !installed;
}

export function promptInstall() {
    if (!isWeb) return;

    const deferred = window.__siedroInstallPrompt;
    if (!deferred) {
        window.location.href = '/instalar';
        return;
    }

    deferred.prompt();
    deferred.userChoice.then(() => {
        window.__siedroInstallPrompt = null;
    });
}
