import Constants from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.appOwnership === 'expo';
export const notificationsAvailable = !isExpoGo;

let notificationsModule: typeof import('expo-notifications') | null = null;
let handlerConfigured = false;

async function getNotifications() {
  if (!notificationsAvailable) return null;
  if (!notificationsModule) {
    notificationsModule = await import('expo-notifications');
  }
  if (notificationsModule && !handlerConfigured) {
    notificationsModule.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
  }
  return notificationsModule;
}

const NOTIF_AFFIRMATIONS = [
  'I am exactly who I need to be today.',
  'I am open to all the goodness this day brings.',
  'I am growing stronger with every breath I take.',
  'I am a magnet for beautiful, unexpected things.',
  'I am capable of more than I have ever imagined.',
  'I am radiant, purposeful, and fully alive.',
  'I am grateful for this new beginning in front of me.',
  'I am moving closer to the life I am meant to live.',
  'I am enough — and then some — everywhere I go.',
  'I am creating something meaningful with my one life.',
  'I am held, guided, and loved beyond what I can see.',
  'I am worthy of joy, rest, and complete fulfillment.',
];

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', {
      name: 'Daily Affirmations',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyNotification(hour: number, minute = 0) {
  const Notifications = await getNotifications();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const text = NOTIF_AFFIRMATIONS[Math.floor(Math.random() * NOTIF_AFFIRMATIONS.length)];
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '✦ Your daily affirmation',
      body: text,
      data: { screen: 'home' },
    },
    trigger: { hour, minute, repeats: true } as any,
  });
}

export async function cancelNotifications() {
  const Notifications = await getNotifications();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
