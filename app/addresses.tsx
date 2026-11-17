import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  Edit2,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Address } from '../src/types/order';
import { addressService } from '../src/services/addressService';
import { AddressModal } from '../src/components/shop/AddressModal';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../src/theme';

export default function AddressesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const fetchAddresses = async () => {
    try {
      const res = await addressService.getAddresses();
      if (res.success && res.addresses) {
        setAddresses(res.addresses);
      }
    } catch (err) {
      console.warn('[AddressesScreen] Error fetching addresses:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAddresses();
  };

  const handleSaveAddress = async (addrData: Omit<Address, '_id'>): Promise<boolean> => {
    try {
      if (editingAddress && editingAddress._id) {
        const res = await addressService.updateAddress(editingAddress._id, addrData);
        if (res.success) {
          setAddresses(res.addresses);
          setEditingAddress(null);
          return true;
        }
      } else {
        const res = await addressService.addAddress(addrData);
        if (res.success) {
          setAddresses(res.addresses);
          return true;
        }
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not save address');
    }
    return false;
  };

  const handleDeleteAddress = (address: Address) => {
    if (!address._id) return;
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete delivery address for "${address.fullName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await addressService.deleteAddress(address._id!);
              if (res.success) {
                setAddresses(res.addresses);
              }
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Could not delete address');
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      const res = await addressService.setDefaultAddress(addressId);
      if (res.success) {
        setAddresses(res.addresses);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not set default address');
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <MapPin size={30} color={colors.accentDark} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>NO SAVED DESTINATIONS</Text>
      <Text style={styles.emptySubtitle}>
        Add your delivery destinations to enjoy seamless one-tap checkout on all atelier orders.
      </Text>
      <Pressable
        style={styles.addBtnPrimary}
        onPress={() => {
          setEditingAddress(null);
          setModalVisible(true);
        }}
      >
        <Plus size={14} color={colors.white} style={{ marginRight: 6 }} />
        <Text style={styles.addBtnPrimaryText}>ADD DELIVERY DESTINATION</Text>
      </Pressable>
    </View>
  );

  const renderAddressCard = ({ item, index }: { item: Address; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 35).duration(260)}
      style={[
        styles.addressCard,
        item.isDefault && styles.addressCardDefault,
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.nameRow}>
          <Text style={styles.recipientName}>{item.fullName}</Text>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>DEFAULT</Text>
            </View>
          )}
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={styles.iconBtn}
            onPress={() => {
              setEditingAddress(item);
              setModalVisible(true);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Edit address"
          >
            <Edit2 size={15} color={colors.shopPrimaryText} />
          </Pressable>

          <Pressable
            style={styles.iconBtn}
            onPress={() => handleDeleteAddress(item)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Delete address"
          >
            <Trash2 size={15} color={colors.shopSecondaryText} />
          </Pressable>
        </View>
      </View>

      <Text style={styles.streetText}>{item.addressLine}</Text>
      <Text style={styles.cityText}>
        {item.city}, {item.state} — {item.postalCode}
      </Text>
      <Text style={styles.phoneText}>Mobile: +91 {item.phoneNumber}</Text>

      {!item.isDefault && item._id && (
        <Pressable
          style={styles.setDefaultBtn}
          onPress={() => handleSetDefault(item._id!)}
        >
          <Text style={styles.setDefaultBtnText}>SET AS DEFAULT DESTINATION</Text>
        </Pressable>
      )}
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.shopPrimaryText} />
        </Pressable>
        <Text style={styles.headerTitle}>SAVED ADDRESSES</Text>
        <Pressable
          onPress={() => {
            setEditingAddress(null);
            setModalVisible(true);
          }}
          style={styles.newBtn}
        >
          <Plus size={18} color={colors.shopPrimaryText} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.shopPrimaryText} />
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item._id || Math.random().toString()}
          renderItem={renderAddressCard}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + spacing.xxxl },
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.shopPrimaryText}
              colors={[colors.shopPrimaryText]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Address Form Modal */}
      <AddressModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
        initialAddress={editingAddress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.shopBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    backgroundColor: colors.shopBackground,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  newBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexGrow: 1,
  },
  addressCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.shopBackground,
  },
  addressCardDefault: {
    borderColor: colors.shopPrimaryText,
    backgroundColor: colors.shopSecondaryBackground,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recipientName: {
    fontFamily: fonts.sans.bold,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    marginRight: 8,
  },
  defaultBadge: {
    backgroundColor: colors.shopPrimaryText,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  defaultBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 7.5,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    padding: 2,
  },
  streetText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    lineHeight: 18,
  },
  cityText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    marginTop: 2,
  },
  phoneText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.shopSecondaryText,
    marginTop: 4,
  },
  setDefaultBtn: {
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.shopBorder,
  },
  setDefaultBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 8.5,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    paddingHorizontal: spacing.xl,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.shopSecondaryBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopSecondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  addBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  addBtnPrimaryText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
