import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export function useReducedTransparency() {
    const [reduzida, setReduzida] = useState(false);
    useEffect(() => {
        let ativo = true;
        AccessibilityInfo.isReduceTransparencyEnabled?.()
            .then((v) => ativo && setReduzida(!!v))
            .catch(() => {});
        const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', (v) => setReduzida(!!v));
        return () => { ativo = false; sub?.remove?.(); };
    }, []);
    return reduzida;
}

export { useReducedMotion };
