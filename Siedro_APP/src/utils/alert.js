import { Alert, Platform } from 'react-native';

export function showAlert(title, message, buttons) {
    if (Platform.OS === 'web') {
        if (buttons && buttons.length > 0) {
            const destructiveOrOk = buttons.find(
                b => b.style === 'destructive' || b.style === 'default' || !b.style
            );
            const cancelButton = buttons.find(b => b.style === 'cancel');

            if (cancelButton && destructiveOrOk) {
                const confirmed = window.confirm(`${title}\n\n${message || ''}`);
                if (confirmed && destructiveOrOk.onPress) {
                    destructiveOrOk.onPress();
                } else if (!confirmed && cancelButton.onPress) {
                    cancelButton.onPress();
                }
            } else {
                window.alert(`${title}\n\n${message || ''}`);
                if (destructiveOrOk && destructiveOrOk.onPress) {
                    destructiveOrOk.onPress();
                }
            }
        } else {
            window.alert(`${title}\n\n${message || ''}`);
        }
    } else {
        Alert.alert(title, message, buttons);
    }
}
