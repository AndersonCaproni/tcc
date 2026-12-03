import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { colors } from '../../constants/theme';

export default function Flag({ uri, size = 24, style }) {
    const dim = { width: size * 1.4, height: size, borderRadius: 4 };
    if (!uri) return <View style={[dim, styles.vazia, style]} />;
    return <Image source={{ uri }} style={[dim, styles.borda, style]} resizeMode="cover" accessible={false} />;
}

const styles = StyleSheet.create({
    vazia: { backgroundColor: colors.separator },
    borda: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
});
