export const colors = {
    skyTop: '#CFE2FF',
    skyBottom: '#F2F7FF',
    orbBlue: '#3D7BFF',
    orbSky: '#38BDF8',
    orbSoft: '#8EC1FF',

    glass: 'rgba(255,255,255,0.72)',
    glassStrong: 'rgba(255,255,255,0.88)',
    glassBorder: 'rgba(255,255,255,0.95)',
    glassSolid: '#FFFFFF',

    ink: '#0B1B3F',
    inkSecondary: '#42506E',
    inkTertiary: '#5C6985',
    onPrimary: '#FFFFFF',

    primary: '#0066FF',
    primaryLip: '#0047B8',
    primaryTint: '#E5EFFF',
    primarySoft: '#BFD6FF',
    deep: '#0A2A6B',
    deepMid: '#0F47B8',
    cyan: '#22B8E6',

    success: '#21A85E',
    successLip: '#16804A',
    successInk: '#16733F',
    successTint: '#E2F6EA',
    danger: '#EF4F55',
    dangerLip: '#C53338',
    dangerInk: '#B3262C',
    dangerTint: '#FFE8E9',
    gold: '#FFC23C',
    goldLip: '#D99A12',
    goldInk: '#7A5A00',
    goldTint: '#FFF3D6',

    tile: '#FFFFFF',
    tileLip: '#D3DFF0',
    tileBorder: '#D9E4F4',
    locked: '#DCE4F0',
    lockedLip: '#BFCADC',
    lockedInk: '#7A879E',

    siteBgTop: '#FFFFFF',
    siteBgMid: '#F0F4FF',
    siteBgBottom: '#E8EFFF',
    siteBlueLight: '#3385FF',
    siteBlueSoft: '#7CB3FF',
    siteGlow: 'rgba(0,102,255,0.10)',
    siteText: '#1A1A1A',
    siteTextSecondary: '#5F6673',
    siteBorder: '#E6EBF5',

    separator: 'rgba(11,27,63,0.08)',
    scrim: 'rgba(8,22,56,0.45)',
};

export const podium = [
    { face: '#FFC23C', lip: '#D99A12', ink: '#7A5A00' },
    { face: '#C9D6E8', lip: '#9FB0C9', ink: '#3E4C66' },
    { face: '#F0A36B', lip: '#C9783F', ink: '#6E3A13' },
];

export const spacing = {
    xxs: 2,
    xs: 4,
    s: 8,
    m: 12,
    l: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    section: 28,
};

export const screenPadding = 20;
export const cardPadding = 20;

export const radius = {
    s: 10,
    m: 16,
    l: 24,
    xl: 32,
    round: 999,
};

export const depth = {
    button: 5,
    tile: 4,
    node: 7,
};

export const shadows = {
    glass: '0px 10px 30px rgba(11, 58, 140, 0.12)',
    floating: '0px 14px 40px rgba(11, 58, 140, 0.20)',
    soft: '0px 4px 14px rgba(11, 58, 140, 0.10)',
};

export const fonts = {
    400: 'Nunito_400Regular',
    600: 'Nunito_600SemiBold',
    700: 'Nunito_700Bold',
    800: 'Nunito_800ExtraBold',
    900: 'Nunito_900Black',
};

export const typography = {
    display: { fontSize: 34, lineHeight: 40, weight: 900, letterSpacing: -0.6 },
    title1: { fontSize: 28, lineHeight: 34, weight: 900, letterSpacing: -0.4 },
    title2: { fontSize: 22, lineHeight: 28, weight: 800, letterSpacing: -0.2 },
    title3: { fontSize: 19, lineHeight: 24, weight: 800 },
    headline: { fontSize: 17, lineHeight: 22, weight: 800 },
    body: { fontSize: 17, lineHeight: 24, weight: 600 },
    callout: { fontSize: 16, lineHeight: 22, weight: 600 },
    subhead: { fontSize: 15, lineHeight: 20, weight: 600 },
    footnote: { fontSize: 13, lineHeight: 18, weight: 700 },
    caption: { fontSize: 12, lineHeight: 16, weight: 700 },
    button: { fontSize: 16, lineHeight: 20, weight: 800, letterSpacing: 0.8 },
};

export const controlHeight = {
    large: 54,
    medium: 46,
};

export const motion = {
    easeOut: [0.23, 1, 0.32, 1],
    easeInOut: [0.77, 0, 0.175, 1],
    press: 120,
    small: 180,
    enter: 280,
    spring: { duration: 400, dampingRatio: 1 },
    springBouncy: { duration: 450, dampingRatio: 0.65 },
};
