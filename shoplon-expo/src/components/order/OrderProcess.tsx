// Shoplon Expo - OrderProgress & ProcessDotWithLine
// Exact 1:1 migration from Flutter lib/components/order_process.dart

import React from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

export type OrderProcessStatus =
  | 'done'
  | 'processing'
  | 'notDoneYeat'
  | 'error'
  | 'canceled';

interface OrderProgressProps {
  orderStatus: OrderProcessStatus;
  processingStatus: OrderProcessStatus;
  packedStatus: OrderProcessStatus;
  shippedStatus: OrderProcessStatus;
  deliveredStatus: OrderProcessStatus;
  isCanceled?: boolean;
}

interface ProcessDotWithLineProps {
  title: string;
  status: OrderProcessStatus;
  nextStatus?: OrderProcessStatus;
  isShowLeftLine?: boolean;
  isShowRightLine?: boolean;
  isActive?: boolean;
}

export const OrderProgress: React.FC<OrderProgressProps> = ({
  orderStatus,
  processingStatus,
  packedStatus,
  shippedStatus,
  deliveredStatus,
  isCanceled = false,
}) => {
  return (
    <View style={styles.progressRow}>
      {/* 1. Ordered */}
      <View style={styles.stepColumn}>
        <ProcessDotWithLine
          isShowLeftLine={false}
          title="Ordered"
          status={orderStatus}
          nextStatus={processingStatus}
        />
      </View>

      {/* 2. Processing */}
      <View style={styles.stepColumn}>
        <ProcessDotWithLine
          isActive={processingStatus === 'processing'}
          title="Processing"
          status={processingStatus}
          nextStatus={packedStatus}
        />
      </View>

      {/* 3. Packed */}
      <View style={styles.stepColumn}>
        <ProcessDotWithLine
          title="Packed"
          status={packedStatus}
          nextStatus={shippedStatus}
          isActive={packedStatus === 'processing'}
        />
      </View>

      {/* 4. Shipped */}
      <View style={styles.stepColumn}>
        <ProcessDotWithLine
          title="Shipped"
          status={shippedStatus}
          nextStatus={isCanceled ? 'error' : deliveredStatus}
          isActive={shippedStatus === 'processing'}
        />
      </View>

      {/* 5. Delivered or Canceled */}
      {isCanceled ? (
        <View style={styles.stepColumn}>
          <ProcessDotWithLine
            title="Canceled"
            status="canceled"
            isShowRightLine={false}
            isActive
          />
        </View>
      ) : (
        <View style={styles.stepColumn}>
          <ProcessDotWithLine
            title="Delivered"
            status={deliveredStatus}
            isShowRightLine={false}
            isActive={deliveredStatus === 'done'}
          />
        </View>
      )}
    </View>
  );
};

export const ProcessDotWithLine: React.FC<ProcessDotWithLineProps> = ({
  title,
  status,
  nextStatus,
  isShowLeftLine = true,
  isShowRightLine = true,
  isActive = false,
}) => {
  const { colors, isDark } = useTheme();

  const successColor = '#2ED573';
  const errorColor = '#EA5B5B';
  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E8E8E9';

  const getLineColor = (s: OrderProcessStatus) => {
    switch (s) {
      case 'notDoneYeat':
        return dividerColor;
      case 'error':
      case 'canceled':
        return errorColor;
      default:
        return successColor;
    }
  };

  const renderStatusDot = (st: OrderProcessStatus) => {
    switch (st) {
      case 'processing':
        return (
          <View style={[styles.avatar, { backgroundColor: successColor }]}>
            <ActivityIndicator size={10} color="#FFFFFF" />
          </View>
        );

      case 'notDoneYeat':
        return (
          <View style={[styles.avatar, { backgroundColor: dividerColor }]}>
            <View
              style={[
                styles.innerDot,
                { backgroundColor: isDark ? '#1C1C25' : '#FFFFFF' },
              ]}
            />
          </View>
        );

      case 'error':
        return (
          <View style={[styles.avatar, { backgroundColor: errorColor }]}>
            <View
              style={[
                styles.innerDot,
                { backgroundColor: isDark ? '#1C1C25' : '#FFFFFF' },
              ]}
            />
          </View>
        );

      case 'canceled':
        return (
          <View style={[styles.avatar, { backgroundColor: errorColor }]}>
            <AppText style={styles.iconSymbol}>✕</AppText>
          </View>
        );

      case 'done':
      default:
        return (
          <View style={[styles.avatar, { backgroundColor: successColor }]}>
            <AppText style={styles.iconSymbol}>✓</AppText>
          </View>
        );
    }
  };

  return (
    <View style={styles.dotContainer}>
      <AppText
        style={[
          styles.stepTitle,
          {
            color: isActive
              ? colors.text
              : isDark
              ? 'rgba(255, 255, 255, 0.45)'
              : '#737378',
            fontWeight: isActive ? '700' : '500',
          },
        ]}
        numberOfLines={1}
      >
        {title}
      </AppText>

      <View style={styles.lineContainer}>
        {/* Left line */}
        {isShowLeftLine ? (
          <View
            style={[
              styles.horizontalLine,
              { backgroundColor: getLineColor(status) },
            ]}
          />
        ) : (
          <View style={styles.spacer} />
        )}

        {/* Center dot widget */}
        {renderStatusDot(status)}

        {/* Right line */}
        {isShowRightLine ? (
          <View
            style={[
              styles.horizontalLine,
              {
                backgroundColor:
                  nextStatus !== undefined ? getLineColor(nextStatus) : successColor,
              },
            ]}
          />
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  stepColumn: {
    flex: 1,
  },
  dotContainer: {
    alignItems: 'center',
  },
  stepTitle: {
    fontSize: 10,
    marginBottom: 8,
    textAlign: 'center',
  },
  lineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  horizontalLine: {
    flex: 1,
    height: 2,
  },
  spacer: {
    flex: 1,
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  iconSymbol: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 12,
  },
});
