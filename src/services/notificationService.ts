import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

// Detecta si la app se está ejecutando dentro del cliente Expo Go
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Import condicional / lazy de expo-notifications para evitar que crashee en Expo Go Android (SDK 53+)
let Notifications: typeof import('expo-notifications') | null = null;

if (!isExpoGo) {
  try {
    Notifications = require('expo-notifications');
    Notifications?.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPresentAlert: true,
      }),
    });
  } catch (e) {
    console.warn('[NotificationService] expo-notifications no está disponible:', e);
  }
}

/**
 * Solicita permisos de notificación al usuario de manera no intrusiva.
 * En Expo Go se salta de forma segura sin generar uncaught error.
 */
export async function solicitarPermisosNotificaciones(): Promise<boolean> {
  if (isExpoGo || !Notifications) {
    // En Expo Go (SDK 53+) las notificaciones remotas y listeners nativos fueron removidos.
    return false;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('clases-recordatorios', {
        name: 'Recordatorios de Clases',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1a4aff',
      });
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Programa una notificación local antes del inicio de la clase.
 * En Expo Go retorna null de forma segura; en Development Build y Production funciona al 100%.
 */
export async function programarRecordatorioClase(
  reservaId: number,
  tituloClase: string,
  fechaHoraInicio: string
): Promise<string | null> {
  if (isExpoGo || !Notifications) {
    return null;
  }

  try {
    const tienePermiso = await solicitarPermisosNotificaciones();
    if (!tienePermiso) return null;

    const fechaInicio = new Date(fechaHoraInicio);
    const ahora = new Date();

    // Tiempo objetivo: 1 hora antes (3600 segundos)
    let fechaDisparo = new Date(fechaInicio.getTime() - 60 * 60 * 1000);

    // Si ya pasamos de 1 hora antes, intentar 10 minutos antes
    if (fechaDisparo.getTime() <= ahora.getTime()) {
      fechaDisparo = new Date(fechaInicio.getTime() - 10 * 60 * 1000);
    }

    if (fechaDisparo.getTime() <= ahora.getTime()) {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ ¡Tu clase en FitFactory comienza pronto!',
        body: `Recuerda que tu clase de "${tituloClase}" inicia a las ${fechaInicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. ¡Prepárate!`,
        data: { reservaId, tipo: 'RECORDATORIO_CLASE' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fechaDisparo,
        channelId: Platform.OS === 'android' ? 'clases-recordatorios' : undefined,
      },
    });

    return notificationId;
  } catch (error) {
    console.warn('[NotificationService] No se pudo programar el recordatorio:', error);
    return null;
  }
}

/**
 * Cancela las notificaciones programadas asociadas a una reserva específica.
 */
export async function cancelarRecordatorioClase(reservaId: number): Promise<void> {
  if (isExpoGo || !Notifications) {
    return;
  }

  try {
    const notificaciones = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of notificaciones) {
      if (notif.content.data?.reservaId === reservaId) {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }
  } catch (error) {
    console.warn('[NotificationService] Error al cancelar recordatorio:', error);
  }
}
