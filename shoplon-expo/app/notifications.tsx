// Shoplon Expo - Notifications Screen
// Recreated from Flutter lib/screens/notification/view/notificatios_screen.dart
// Route: /notifications

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { DotsVIcon } from '../src/components/icons/ProfileIcons';
import { OrderReceiptIcon } from '../src/components/icons/CartIcons';
import { NotificationIcon } from '../src/components/icons/NavIcons';
import { ILLUSTRATIONS } from '../src/assets';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  type: 'order' | 'promo' | 'system';
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Order #982348 Shipped',
    description: 'Your package is on its way via standard courier. Track live in My Orders.',
    time: '2 hours ago',
    isRead: false,
    type: 'order',
  },
  {
    id: 'notif-2',
    title: 'Weekend Flash Sale!',
    description: 'Get up to 50% discount on Lilys Clothes collection with code SHOPLON20.',
    time: 'Yesterday',
    isRead: false,
    type: 'promo',
  },
  {
    id: 'notif-3',
    title: 'Welcome to Shoplon VIP',
    description: 'You are now a Silver VIP member. Enjoy free returns and exclusive perks.',
    time: '3 days ago',
    isRead: true,
    type: 'system',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [showPromoBanner, setShowPromoBanner] = useState(true);

  const handleMenuPress = () => {
    Alert.alert(
      'Notification Options',
      'Manage your notifications:',
      [
        {
          text: 'Mark All as Read',
          onPress: () => {
            setNotifications((prev) =>
              prev.map((n) => ({ ...n, isRead: true }))
            );
          },
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => setNotifications([]),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const bannerIllustration = isDark
    ? ILLUSTRATIONS.turnOnNotification.dark
    : ILLUSTRATIONS.turnOnNotification.light;

  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top AppBar matching Flutter AppBar */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          Notifications
        </AppText>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleMenuPress}
          style={[styles.menuBtn, { backgroundColor: colors.surface }]}
        >
          <DotsVIcon size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* Enable Notification Banner (TurnOnNotification) */}
        {showPromoBanner && (
          <View
            style={[
              styles.turnOnBanner,
              {
                backgroundColor: isDark ? '#1C1C25' : '#F8F8F9',
                borderColor: dividerColor,
              },
            ]}
          >
            <Image
              source={bannerIllustration}
              style={styles.bannerImage}
              resizeMode="contain"
            />
            <View style={styles.bannerTextCol}>
              <AppText style={[styles.bannerTitle, { color: colors.text }]}>
                Turn on notifications
              </AppText>
              <AppText
                style={[
                  styles.bannerDesc,
                  { color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#737378' },
                ]}
              >
                Never miss limited drops, order dispatches, and flash discounts.
              </AppText>
            </View>
            <TouchableOpacity
              onPress={() => setShowPromoBanner(false)}
              style={styles.closeBannerBtn}
            >
              <AppText style={{ fontSize: 16, color: colors.textSecondary }}>✕</AppText>
            </TouchableOpacity>
          </View>
        )}

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image
              source={
                isDark
                  ? ILLUSTRATIONS.emptyState.dark
                  : ILLUSTRATIONS.emptyState.light
              }
              style={styles.emptyIllustration}
              resizeMode="contain"
            />
            <AppText style={[styles.emptyTitle, { color: colors.text }]}>
              No Notifications
            </AppText>
            <AppText
              style={[
                styles.emptySubtitle,
                { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
              ]}
            >
              You're all caught up! New updates regarding your orders will appear here.
            </AppText>
          </View>
        ) : (
          notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => {
                if (item.type === 'order') router.push('/orders');
              }}
              style={[
                styles.notifCard,
                {
                  backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
                  borderColor: dividerColor,
                },
              ]}
            >
              <View
                style={[
                  styles.notifIconCircle,
                  {
                    backgroundColor:
                      item.type === 'order'
                        ? isDark ? 'rgba(123, 97, 255, 0.2)' : '#ECE8FF'
                        : isDark ? 'rgba(0, 197, 105, 0.2)' : '#E8F8F0',
                  },
                ]}
              >
                {item.type === 'order' ? (
                  <OrderReceiptIcon size={18} color={colors.primary} />
                ) : (
                  <NotificationIcon size={18} color="#00C569" />
                )}
              </View>

              <View style={styles.notifDetails}>
                <View style={styles.notifTopRow}>
                  <AppText style={[styles.notifTitle, { color: colors.text }]}>
                    {item.title}
                  </AppText>
                  <AppText
                    style={[
                      styles.notifTime,
                      { color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#A2A2A5' },
                    ]}
                  >
                    {item.time}
                  </AppText>
                </View>

                <AppText
                  style={[
                    styles.notifBody,
                    { color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#737378' },
                  ]}
                >
                  {item.description}
                </AppText>
              </View>

              {!item.isRead && (
                <View
                  style={[
                    styles.unreadDot,
                    { backgroundColor: colors.primary },
                  ]}
                />
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  turnOnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  bannerImage: {
    width: 60,
    height: 60,
  },
  bannerTextCol: {
    flex: 1,
    marginLeft: 12,
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  bannerDesc: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  closeBannerBtn: {
    padding: 6,
    alignSelf: 'flex-start',
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  notifIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDetails: {
    flex: 1,
    marginLeft: 12,
  },
  notifTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  notifTime: {
    fontSize: 10,
  },
  notifBody: {
    fontSize: 12,
    lineHeight: 16,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIllustration: {
    width: 160,
    height: 140,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
});
