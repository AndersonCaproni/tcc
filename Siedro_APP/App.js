import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
    useFonts, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black,
} from '@expo-google-fonts/nunito';
import AppNavigator from './src/navigation/AppNavigator';
import { TelaAbertura } from './src/components/ui/Carregando';
import { prepararSons } from './src/utils/sons';

export default function App() {
    const [fontesProntas, erroFontes] = useFonts({
        Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black,
    });

    useEffect(() => { prepararSons(); }, []);

    if (!fontesProntas && !erroFontes) return <TelaAbertura />;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <AppNavigator />
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
