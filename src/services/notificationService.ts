import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Configure notification behavior when app is in foreground
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Request user permission for local notifications
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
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
      await Notifications.setNotificationChannelAsync('outfit-reminders', {
        name: 'Outfit Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#B49A7A',
      });
    }

    return true;
  } catch (error) {
    console.warn('[NotificationService] Permission request failed:', error);
    return false;
  }
}

export interface OutfitReminderOptions {
  title: string;
  body: string;
  triggerDate: Date;
  data?: Record<string, unknown>;
}

/**
 * Schedule a local notification for an outfit
 */
export async function scheduleOutfitReminder(
  options: OutfitReminderOptions
): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null;
  }

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.warn('[NotificationService] Permissions not granted for reminder.');
      return null;
    }

    const now = new Date();
    if (options.triggerDate.getTime() <= now.getTime()) {
      console.warn('[NotificationService] Reminder trigger date is in the past.');
      return null;
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        sound: true,
        data: options.data,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: options.triggerDate,
        channelId: Platform.OS === 'android' ? 'outfit-reminders' : undefined,
      },
    });

    return identifier;
  } catch (error) {
    console.warn('[NotificationService] Failed to schedule notification:', error);
    return null;
  }
}

/**
 * Cancel a scheduled outfit reminder
 */
export async function cancelOutfitReminder(identifier: string): Promise<void> {
  if (Platform.OS === 'web' || !identifier) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    console.warn('[NotificationService] Failed to cancel notification:', error);
  }
}
