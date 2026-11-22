// Shoplon Expo - Orders Screen
// Recreated from Flutter lib/screens/order/views/orders_screen.dart & OrderStatusCard
// Route: /orders

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme';
import { AppText } from '../src/components/AppText';
import { useCart, ShoplonOrder } from '../src/context/CartContext';
import { OrderStatusCard } from '../src/components/order/OrderStatusCard';

type FilterTab = 'all' | 'processing' | 'delivered' | 'canceled';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All Orders' },
  { key: 'processing', label: 'In Progress' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'canceled', label: 'Canceled' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { orders, cancelOrder } = useCart();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'processing') {
      return (
        order.status === 'ordered' ||
        order.status === 'processing' ||
        order.status === 'packed' ||
        order.status === 'shipped'
      );
    }
    if (activeTab === 'delivered') return order.status === 'delivered';
    if (activeTab === 'canceled') return order.status === 'canceled';
    return true;
  });

  const handleOrderPress = (order: ShoplonOrder) => {
    const isOngoing =
      order.status === 'ordered' ||
      order.status === 'processing' ||
      order.status === 'packed' ||
      order.status === 'shipped';

    if (isOngoing) {
      Alert.alert(
        `Order #${order.orderId}`,
        `Current Status: ${order.status.toUpperCase()}\nTotal: $${order.total.toFixed(2)}\nDelivering to: ${order.deliveryAddress.street}, ${order.deliveryAddress.cityStateZip}`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Cancel Order',
            style: 'destructive',
            onPress: () => {
              cancelOrder(order.orderId);
              Alert.alert('Order Canceled', `Order #${order.orderId} has been canceled.`);
            },
          },
        ]
      );
    } else {
      Alert.alert(
        `Order #${order.orderId}`,
        `Status: ${order.status.toUpperCase()}\nPlaced on: ${order.placedOn}\nTotal: $${order.total.toFixed(2)}\nItems: ${order.items.length}`
      );
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <AppText style={{ fontSize: 18, color: colors.text }}>←</AppText>
        </TouchableOpacity>

        <AppText style={[styles.headerTitle, { color: colors.text }]}>
          My Orders
        </AppText>

        <View style={{ width: 38 }} />
      </View>

      {/* Filter Tabs Bar */}
      <View style={styles.tabsRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => setActiveTab(tab.key)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isDark
                      ? '#1C1C25'
                      : '#F3F3F4',
                  },
                ]}
              >
                <AppText
                  style={[
                    styles.tabChipText,
                    {
                      color: isActive
                        ? '#FFFFFF'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.7)'
                        : '#737378',
                      fontWeight: isActive ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Orders List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={[styles.emptyTitle, { color: colors.text }]}>
              No Orders Found
            </AppText>
            <AppText
              style={[
                styles.emptySubtitle,
                { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
              ]}
            >
              You don't have any orders in this category yet.
            </AppText>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <OrderStatusCard
              key={order.orderId}
              order={order}
              onPress={() => handleOrderPress(order)}
            />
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
  tabsRow: {
    paddingVertical: 8,
  },
  tabsScroll: {
    paddingHorizontal: 16,
  },
  tabChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  tabChipText: {
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
});
