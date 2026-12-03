import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { colors } from '../../constants/theme';
import { useReducedMotion } from './useAcessibilidade';

function Orbe({ id, cx, cy, r, cor, opacidade }) {
    return (
        <>
            <Defs>
                <RadialGradient id={id} cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={cor} stopOpacity={opacidade} />
                    <Stop offset="1" stopColor={cor} stopOpacity={0} />
                </RadialGradient>
            </Defs>
            <Circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
        </>
    );
}

export default function Aurora({ scrollY, variant = 'sky' }) {
    const { width, height } = useWindowDimensions();
    const reduzido = useReducedMotion();

    const parallax = useAnimatedStyle(() => {
        if (!scrollY || reduzido) return {};
        return {
            transform: [{ translateY: interpolate(scrollY.get(), [0, 800], [0, -200], Extrapolation.CLAMP) }],
        };
    });

    const escuro = variant === 'deep';
    if (variant === 'site') {
        return (
            <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
                <LinearGradient
                    colors={[colors.siteBgTop, colors.siteBgMid, colors.siteBgBottom]}
                    locations={[0, 0.4, 1]}
                    start={{ x: 0.2, y: 0 }}
                    end={{ x: 0.8, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                <Svg width={width} height={height}>
                    <Orbe id="s1" cx={width * 1.05} cy={height * 0.02} r={width * 0.8} cor={colors.primary} opacidade={0.16} />
                    <Orbe id="s2" cx={width * -0.1} cy={height * 0.95} r={width * 0.75} cor={colors.siteBlueLight} opacidade={0.14} />
                    <Orbe id="s3" cx={width * 0.7} cy={height * 0.45} r={width * 0.35} cor={colors.siteBlueSoft} opacidade={0.18} />
                </Svg>
            </View>
        );
    }
    return (
        <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
            <LinearGradient
                colors={escuro ? [colors.deep, colors.deepMid, colors.primary] : [colors.skyTop, colors.skyBottom, colors.skyBottom]}
                locations={[0, 0.55, 1]}
                style={StyleSheet.absoluteFill}
            />
            <Animated.View style={[StyleSheet.absoluteFill, { height: height * 1.4 }, parallax]}>
                <Svg width={width} height={height * 1.4}>
                    <Orbe id="a" cx={width * 0.1} cy={height * 0.08} r={width * 0.75} cor={escuro ? colors.cyan : colors.orbBlue} opacidade={escuro ? 0.45 : 0.32} />
                    <Orbe id="b" cx={width * 0.95} cy={height * 0.3} r={width * 0.7} cor={colors.orbSky} opacidade={escuro ? 0.35 : 0.3} />
                    <Orbe id="c" cx={width * 0.25} cy={height * 0.75} r={width * 0.8} cor={escuro ? colors.orbBlue : colors.orbSoft} opacidade={0.3} />
                </Svg>
            </Animated.View>
        </View>
    );
}
