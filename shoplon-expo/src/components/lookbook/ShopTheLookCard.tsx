// Shoplon Expo - "Shop The Look" Editorial Hotspot Lookbook Card
// Inspired by Zara & Net-a-Porter interactive editorial outfit tagging

import React, { useState, useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { useCart } from '../../context/CartContext';
import { AppText } from '../AppText';
import {
  LookbookOutfit,
  LookbookHotspot,
  SHOP_THE_LOOK_SETS,
  findProductById,
} from '../../data/products';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOOK_HEIGHT = SCREEN_WIDTH * 1.35;

function HotspotPin({
  hotspot,
  isActive,
  onPress,
}: {
  hotspot: LookbookHotspot;
  isActive: boolean;
  onPress: () => void;
}) {
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.8);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(2.2, { duration: 1500, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 250 }),
        withTiming(0, { duration: 1250 })
      ),
      -1,
      false
    );
  }, []);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.hotspotTouchTarget,
        {
          left: `${hotspot.xPercent}%`,
          top: `${hotspot.yPercent}%`,
        },
      ]}
    >
      <Animated.View style={[styles.pulseRing, ringStyle]} />
      <View style={[styles.corePin, isActive && styles.corePinActive]}>
        <AppText style={[styles.pinPlusText, isActive && { color: '#FFFFFF' }]}>
          {isActive ? '×' : '+'}
        </AppText>
      </View>
    </TouchableOpacity>
  );
}

export const ShopTheLookCard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { addItem } = useCart();

  const [activeOutfitIndex, setActiveOutfitIndex] = useState(0);
  const outfit: LookbookOutfit = SHOP_THE_LOOK_SETS[activeOutfitIndex];
  const [selectedHotspot, setSelectedHotspot] = useState<LookbookHotspot | null>(
    outfit.hotspots[0]
  );

  const handleHotspotPress = (hs: LookbookHotspot) => {
    if (selectedHotspot?.id === hs.id) {
      setSelectedHotspot(null);
    } else {
      setSelectedHotspot(hs);
    }
  };

  const handleAddBundleToBag = () => {
    outfit.hotspots.forEach((hs) => {
      const prod = findProductById(hs.productId);
      if (prod) {
        addItem(prod, {
          size: 'M',
          color: { name: 'Editorial Look', hex: '#16161E' },
          quantity: 1,
        });
      }
    });

    Alert.alert(
      'Complete Outfit Added to Bag!',
      `All ${outfit.hotspots.length} curated pieces from "${outfit.title}" have been added to your shopping bag.`,
      [{ text: 'View Bag', onPress: () => router.push('/(tabs)/cart') }, { text: 'Continue' }]
    );
  };

  const handleViewProduct = (productId: string) => {
    router.push({
      pathname: '/product-details',
      params: { id: productId },
    });
  };

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View>
          <AppText
            style={[
              styles.sectionOverline,
              { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
            ]}
          >
            EDITORIAL LOOKBOOK
          </AppText>
          <AppText style={[styles.sectionHeading, { color: colors.text }]}>
            Shop The Look
          </AppText>
        </View>

        {/* Outfit Switcher Pills */}
        <View style={styles.switcherPills}>
          {SHOP_THE_LOOK_SETS.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.7}
              onPress={() => {
                setActiveOutfitIndex(idx);
                setSelectedHotspot(SHOP_THE_LOOK_SETS[idx].hotspots[0]);
              }}
              style={[
                styles.switcherPill,
                activeOutfitIndex === idx && [
                  styles.switcherPillActive,
                  { backgroundColor: isDark ? '#C5A880' : '#111116' },
                ],
              ]}
            >
              <AppText
                style={[
                  styles.switcherPillText,
                  activeOutfitIndex === idx
                    ? { color: isDark ? '#111116' : '#FFFFFF' }
                    : { color: isDark ? '#A0A0A5' : '#737378' },
                ]}
              >
                {`LOOK 0${idx + 1}`}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Main Interactive Look Image Box */}
      <View style={[styles.imageBox, { height: LOOK_HEIGHT }]}>
        <Image
          source={{ uri: outfit.image }}
          style={styles.modelImage}
          resizeMode="cover"
        />
        <View style={styles.vignetteOverlay} />

        {/* Editorial Top Season Tag */}
        <View style={styles.topSeasonBadge}>
          <AppText style={styles.seasonBadgeText}>{outfit.season}</AppText>
        </View>

        {/* Hotspot Pins */}
        {outfit.hotspots.map((hs) => (
          <HotspotPin
            key={hs.id}
            hotspot={hs}
            isActive={selectedHotspot?.id === hs.id}
            onPress={() => handleHotspotPress(hs)}
          />
        ))}

        {/* Active Hotspot Preview Card Popover */}
        {selectedHotspot && (
          <View style={styles.popoverContainer}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => handleViewProduct(selectedHotspot.productId)}
                style={[
                  styles.popoverCard,
                  {
                    backgroundColor: isDark
                      ? 'rgba(17, 17, 22, 0.94)'
                      : 'rgba(255, 255, 255, 0.96)',
                    borderColor: isDark ? '#C5A880' : '#111116',
                  },
                ]}
              >
                <View style={styles.popoverInfo}>
                  <AppText
                    style={[
                      styles.popoverBrand,
                      { color: '#C5A880' },
                    ]}
                  >
                    {selectedHotspot.brandName.toUpperCase()}
                  </AppText>
                  <AppText
                    style={[styles.popoverTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {selectedHotspot.title}
                  </AppText>
                  <AppText style={[styles.popoverPrice, { color: colors.text }]}>
                    {`$${selectedHotspot.price}`}
                  </AppText>
                </View>

                <View
                  style={[
                    styles.viewPill,
                    { backgroundColor: isDark ? '#C5A880' : '#111116' },
                  ]}
                >
                  <AppText
                    style={[
                      styles.viewPillText,
                      { color: isDark ? '#111116' : '#FFFFFF' },
                    ]}
                  >
                    VIEW →
                  </AppText>
                </View>
              </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bundle Add Action Footer */}
      <View
        style={[
          styles.bundleFooter,
          {
            backgroundColor: isDark ? '#1C1C25' : '#F8F8FA',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEAED',
          },
        ]}
      >
        <View style={styles.bundleTextCol}>
          <AppText style={[styles.bundleTitle, { color: colors.text }]}>
            {outfit.title}
          </AppText>
          <AppText
            style={[
              styles.bundleSubtitle,
              { color: isDark ? 'rgba(255, 255, 255, 0.55)' : '#737378' },
            ]}
          >
            {`${outfit.hotspots.length} Coordinated Pieces • Complete Wardrobe`}
          </AppText>
        </View>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleAddBundleToBag}
          style={[
            styles.addBundleBtn,
            { backgroundColor: isDark ? '#C5A880' : '#111116' },
          ]}
        >
          <AppText
            style={[
              styles.addBundleBtnText,
              { color: isDark ? '#111116' : '#FFFFFF' },
            ]}
          >
            {`SHOP FULL LOOK • $${outfit.totalBundlePrice}`}
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  switcherPills: {
    flexDirection: 'row',
    gap: 6,
  },
  switcherPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.25)',
  },
  switcherPillActive: {
    borderColor: 'transparent',
  },
  switcherPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  imageBox: {
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E1E26',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  modelImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  vignetteOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },
  topSeasonBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(10, 10, 15, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  seasonBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  hotspotTouchTarget: {
    position: 'absolute',
    width: 38,
    height: 38,
    marginLeft: -19,
    marginTop: -19,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  pulseRing: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  corePin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },
  corePinActive: {
    backgroundColor: '#7B61FF',
  },
  pinPlusText: {
    color: '#16161E',
    fontSize: 14,
    fontWeight: '800',
    marginTop: -1,
  },
  popoverContainer: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    zIndex: 20,
  },
  popoverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  popoverInfo: {
    flex: 1,
    paddingRight: 8,
  },
  popoverBrand: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  popoverTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginVertical: 2,
  },
  popoverPrice: {
    color: '#31B0D8',
    fontSize: 13,
    fontWeight: '800',
  },
  viewPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 4,
  },
  viewPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  bundleFooter: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  bundleTextCol: {
    marginBottom: 10,
  },
  bundleTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  bundleSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  addBundleBtn: {
    height: 42,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBundleBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
