// Shoplon Expo - OrderStatusCard Component
// Exact 1:1 migration from Flutter lib/components/order_status_card.dart

import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { MiniRightChevron } from '../icons/CartIcons';
import { OrderProgress, OrderProcessStatus } from './OrderProcess';
import { ShoplonOrder } from '../../context/CartContext';

interface OrderStatusCardProps {
  order: ShoplonOrder;
  onPress?: () => void;
}

export const OrderStatusCard: React.FC<OrderStatusCardProps> = ({
  order,
  onPress,
}) => {
  const { colors, isDark } = useTheme();

  // Map order.status string to Flutter 5-stage statuses
  const getStageStatuses = (status: ShoplonOrder['status']) => {
    switch (status) {
      case 'ordered':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'processing' as OrderProcessStatus,
          packedStatus: 'notDoneYeat' as OrderProcessStatus,
          shippedStatus: 'notDoneYeat' as OrderProcessStatus,
          deliveredStatus: 'notDoneYeat' as OrderProcessStatus,
          isCanceled: false,
        };
      case 'processing':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'done' as OrderProcessStatus,
          packedStatus: 'processing' as OrderProcessStatus,
          shippedStatus: 'notDoneYeat' as OrderProcessStatus,
          deliveredStatus: 'notDoneYeat' as OrderProcessStatus,
          isCanceled: false,
        };
      case 'packed':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'done' as OrderProcessStatus,
          packedStatus: 'done' as OrderProcessStatus,
          shippedStatus: 'processing' as OrderProcessStatus,
          deliveredStatus: 'notDoneYeat' as OrderProcessStatus,
          isCanceled: false,
        };
      case 'shipped':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'done' as OrderProcessStatus,
          packedStatus: 'done' as OrderProcessStatus,
          shippedStatus: 'done' as OrderProcessStatus,
          deliveredStatus: 'processing' as OrderProcessStatus,
          isCanceled: false,
        };
      case 'delivered':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'done' as OrderProcessStatus,
          packedStatus: 'done' as OrderProcessStatus,
          shippedStatus: 'done' as OrderProcessStatus,
          deliveredStatus: 'done' as OrderProcessStatus,
          isCanceled: false,
        };
      case 'canceled':
        return {
          orderStatus: 'done' as OrderProcessStatus,
          processingStatus: 'done' as OrderProcessStatus,
          packedStatus: 'notDoneYeat' as OrderProcessStatus,
          shippedStatus: 'notDoneYeat' as OrderProcessStatus,
          deliveredStatus: 'notDoneYeat' as OrderProcessStatus,
          isCanceled: true,
        };
    }
  };

  const stages = getStageStatuses(order.status);
  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E8E8E9';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.cardContainer,
        {
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
          borderColor: dividerColor,
        },
      ]}
    >
      {/* Top Header: Order ID & Placed On */}
      <View style={styles.headerPadding}>
        <View style={styles.headerRow}>
          <View>
            <View style={styles.orderIdRow}>
              <AppText
                style={[
                  styles.orderPrefix,
                  { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
                ]}
              >
                Order
              </AppText>
              <AppText style={[styles.orderNumber, { color: colors.text }]}>
                #{order.orderId}
              </AppText>
            </View>

            <AppText
              style={[
                styles.placedOnText,
                { color: isDark ? 'rgba(255, 255, 255, 0.85)' : '#16161E' },
              ]}
            >
              Placed on {order.placedOn}
            </AppText>
          </View>

          <MiniRightChevron
            size={22}
            color={isDark ? 'rgba(255, 255, 255, 0.4)' : '#A2A2A5'}
          />
        </View>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: dividerColor }]} />

      {/* Order Progress 5-stage timeline */}
      <View style={styles.progressPadding}>
        <OrderProgress
          orderStatus={stages.orderStatus}
          processingStatus={stages.processingStatus}
          packedStatus={stages.packedStatus}
          shippedStatus={stages.shippedStatus}
          deliveredStatus={stages.deliveredStatus}
          isCanceled={stages.isCanceled}
        />
      </View>

      {/* Order Products Preview Row */}
      {order.items && order.items.length > 0 && (
        <View style={styles.productsPadding}>
          <View style={[styles.productDivider, { backgroundColor: dividerColor }]} />
          <View style={styles.itemsPreviewRow}>
            <View style={styles.thumbnailsGroup}>
              {order.items.slice(0, 3).map((item, idx) => (
                <View
                  key={`${item.id}-${idx}`}
                  style={[
                    styles.thumbWrapper,
                    {
                      borderColor: isDark ? '#1C1C25' : '#FFFFFF',
                      backgroundColor: '#F3F3F4',
                    },
                  ]}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.thumbImage}
                    resizeMode="cover"
                  />
                </View>
              ))}
              {order.items.length > 3 && (
                <View
                  style={[
                    styles.moreBadge,
                    { backgroundColor: isDark ? '#16161E' : '#F3F3F4' },
                  ]}
                >
                  <AppText style={styles.moreBadgeText}>
                    +{order.items.length - 3}
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.itemsInfoRight}>
              <AppText
                style={[
                  styles.itemsCountText,
                  { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#737378' },
                ]}
              >
                {order.items.reduce((s, i) => s + i.quantity, 0)} item
                {order.items.length > 1 ? 's' : ''}
              </AppText>
              <AppText style={[styles.totalPriceText, { color: colors.primary }]}>
                {`$${order.total.toFixed(2)}`}
              </AppText>
            </View>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  headerPadding: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  orderPrefix: {
    fontSize: 12,
    fontWeight: '500',
    marginRight: 6,
  },
  orderNumber: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Medium',
  },
  placedOnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
  progressPadding: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  productsPadding: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  productDivider: {
    height: 1,
    marginBottom: 12,
  },
  itemsPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  thumbnailsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbWrapper: {
    width: 44,
    height: 52,
    borderRadius: 6,
    borderWidth: 1.5,
    overflow: 'hidden',
    marginRight: 6,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  moreBadge: {
    width: 32,
    height: 52,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  itemsInfoRight: {
    alignItems: 'flex-end',
  },
  itemsCountText: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 2,
  },
  totalPriceText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'GrandisExtended-Bold',
  },
});
