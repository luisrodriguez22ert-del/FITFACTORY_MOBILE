import { Alert as RNAlert, Platform, type AlertButton } from 'react-native';

/**
 * Alert multiplataforma.
 * En react-native-web, `Alert.alert` NO hace nada (los avisos no se ven y parece
 * que el botón "no responde"). Aquí se usa window.alert / window.confirm en web
 * y el Alert nativo en Android/iOS.
 */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    if (Platform.OS !== 'web') {
      RNAlert.alert(title, message, buttons);
      return;
    }
    const texto = message ? `${title}\n\n${message}` : title;
    if (buttons && buttons.length > 1) {
      // Con 2+ botones: confirm → OK ejecuta el último botón que no sea "cancel"
      const aceptar = [...buttons].reverse().find((b) => b.style !== 'cancel');
      const cancelar = buttons.find((b) => b.style === 'cancel');
      if (window.confirm(texto)) aceptar?.onPress?.();
      else cancelar?.onPress?.();
      return;
    }
    window.alert(texto);
    buttons?.[0]?.onPress?.();
  },
};
