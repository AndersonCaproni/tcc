import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';

import { colors, fonts } from '../constants/theme';
import { GlassTabBar, TelaAbertura } from '../components/ui';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { AppLanguageProvider, useAppLanguage } from '../context/AppLanguageContext';

import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import VerifyEmailScreen from '../screens/VerifyEmailScreen';
import HomeScreen from '../screens/HomeScreen';
import TrailScreen from '../screens/TrailScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ExerciseScreen from '../screens/ExerciseScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import AppLanguageScreen from '../screens/AppLanguageScreen';
import AchievementDetailScreen from '../screens/AchievementDetailScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const navigationTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.skyBottom, card: colors.skyTop, text: colors.ink, border: 'transparent' },
};

const cabecalho = {
    headerShown: true,
    headerTintColor: colors.primary,
    headerTitleStyle: { fontFamily: fonts[800], fontSize: 17, color: colors.ink },
    headerStyle: { backgroundColor: colors.skyTop },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: colors.skyBottom },
};

const ICONES = {
    Home: ['home', 'home-outline'],
    Trail: ['map', 'map-outline'],
    Ranking: ['trophy', 'trophy-outline'],
    Profile: ['person-circle', 'person-circle-outline'],
};

function TabsNavigator() {
    const { t } = useAppLanguage();
    return (
        <Tabs.Navigator
            tabBar={(props) => <GlassTabBar {...props} />}
            screenOptions={({ route }) => ({
                headerShown: false,
                animation: 'none',
                sceneStyle: { backgroundColor: colors.skyBottom },
                tabBarIconName: (ativo) => ICONES[route.name][ativo ? 0 : 1],
            })}
        >
            <Tabs.Screen name="Home" component={HomeScreen} options={{ title: t('tab_home') }} />
            <Tabs.Screen name="Trail" component={TrailScreen} options={{ title: t('tab_trail') }} />
            <Tabs.Screen name="Ranking" component={LeaderboardScreen} options={{ title: t('tab_ranking') }} />
            <Tabs.Screen name="Profile" component={ProfileScreen} options={{ title: t('tab_profile') }} />
        </Tabs.Navigator>
    );
}

function RootNavigator() {
    const { isAuthenticated, loading } = useAuth();
    const { t } = useAppLanguage();

    if (loading) return <TelaAbertura />;

    return (
        <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.skyBottom } }}>
                {!isAuthenticated ? (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} options={{ ...cabecalho, title: t('signup_title') }} />
                        <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} options={{ ...cabecalho, title: t('verify_title') }} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ ...cabecalho, title: t('forgot_title') }} />
                        <Stack.Screen name="AppLanguage" component={AppLanguageScreen} options={{ ...cabecalho, title: t('app_language_title') }} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Tabs" component={TabsNavigator} />
                        <Stack.Screen
                            name="Exercise"
                            component={ExerciseScreen}
                            options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'slide_from_bottom' }}
                        />
                        <Stack.Screen name="AchievementDetail" component={AchievementDetailScreen} options={{ ...cabecalho, title: t('answer_title') }} />
                        <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ ...cabecalho, title: t('edit_title') }} />
                        <Stack.Screen name="AppLanguage" component={AppLanguageScreen} options={{ ...cabecalho, title: t('app_language_title') }} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default function AppNavigator() {
    return (
        <AppLanguageProvider>
            <AuthProvider>
                <LanguageProvider>
                    <RootNavigator />
                </LanguageProvider>
            </AuthProvider>
        </AppLanguageProvider>
    );
}
