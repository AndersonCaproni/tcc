import React, { useEffect } from 'react';
import { Image } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, withSpring, Easing } from 'react-native-reanimated';
import { useReducedMotion } from './useAcessibilidade';

const POSES = {
    cabeca: require('../../assets/logo.png'),
    ola: require('../../assets/mascote/ola.png'),
    pensando: require('../../assets/mascote/pensando.png'),
    comemorando: require('../../assets/mascote/comemorando.png'),
    animando: require('../../assets/mascote/animando.png'),
    carta: require('../../assets/mascote/carta.png'),
    procurando: require('../../assets/mascote/procurando.png'),
    trofeu: require('../../assets/mascote/trofeu.png'),
    andando: require('../../assets/mascote/andando.png'),
    musica: require('../../assets/mascote/musica.png'),
};

export default function Mascot({ size = 96, mood = 'still', pose = 'cabeca', style }) {
    const y = useSharedValue(0);
    const escala = useSharedValue(mood === 'jump' ? 0.6 : 1);
    const reduzido = useReducedMotion();

    useEffect(() => {
        if (reduzido) { escala.set(1); return; }
        if (mood === 'idle') {
            const suave = Easing.inOut(Easing.sin);
            y.set(withRepeat(withSequence(
                withTiming(-5, { duration: 1400, easing: suave }),
                withTiming(0, { duration: 1400, easing: suave }),
            ), -1));
        } else if (mood === 'jump') {
            escala.set(withSpring(1, { duration: 500, dampingRatio: 0.55 }));
            y.set(withSequence(
                withTiming(-24, { duration: 220, easing: Easing.bezier(0.23, 1, 0.32, 1) }),
                withSpring(0, { duration: 450, dampingRatio: 0.5 }),
            ));
        }
    }, [mood, reduzido, y, escala]);

    const animado = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }, { scale: escala.get() }] }));

    return (
        <Animated.View style={[animado, style]} accessible={false}>
            <Image source={POSES[pose] || POSES.cabeca} style={{ width: size, height: size }} />
        </Animated.View>
    );
}
