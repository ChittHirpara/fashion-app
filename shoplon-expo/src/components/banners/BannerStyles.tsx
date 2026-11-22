// Shoplon Expo - Replicated Banner Styles (BannerMStyle 1-4 and BannerSStyle 1, 5)
// Source: Flutter lib/components/Banner/

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { BannerM } from './BannerM';
import { BannerS } from './BannerS';
import { BannerDiscountTag } from './BannerDiscountTag';
import { AppText } from '../AppText';
import { ArrowRightIcon, MiniRightIcon } from '../icons/HomeIcons';

// -------------------------------------------------------------
// 1. Banner M Style 1 (Free Shipping Editorial)
// -------------------------------------------------------------
interface BannerMStyle1Props {
  image?: string;
  text?: string;
  onPress?: () => void;
}

export const BannerMStyle1: React.FC<BannerMStyle1Props> = ({
  image = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
  text = 'New items with \nFree shipping',
  onPress,
}) => {
  return (
    <BannerM image={image} onPress={onPress}>
      <View style={styles.m1Container}>
        <AppText style={styles.m1Title}>{text}</AppText>
        <View style={styles.m1CtaWrapper}>
          <AppText style={styles.m1CtaText}>Shop now</AppText>
          <View style={styles.m1CtaUnderline} />
        </View>
      </View>
    </BannerM>
  );
};

// -------------------------------------------------------------
// 2. Banner M Style 2 (Black Friday with Ribbon Tag)
// -------------------------------------------------------------
interface BannerMStyle2Props {
  image?: string;
  title?: string;
  subtitle?: string;
  discountPercent?: number;
  onPress?: () => void;
}

export const BannerMStyle2: React.FC<BannerMStyle2Props> = ({
  image = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80',
  title = 'Black \nfriday',
  subtitle = 'Collection',
  discountPercent = 50,
  onPress,
}) => {
  return (
    <BannerM image={image} onPress={onPress}>
      <View style={styles.mRowContainer}>
        <View style={styles.mTextCol}>
          <AppText style={styles.mDisplayTitle}>{title.toUpperCase()}</AppText>
          {subtitle && (
            <AppText style={styles.mSubtitle}>{subtitle.toUpperCase()}</AppText>
          )}
        </View>
        <CircularArrowButton onPress={onPress} />
      </View>
      <View style={styles.topCenterTag}>
        <BannerDiscountTag percentage={discountPercent} />
      </View>
    </BannerM>
  );
};

// -------------------------------------------------------------
// 3. Banner M Style 3 (Grab Yours Now with Tag Badge)
// -------------------------------------------------------------
interface BannerMStyle3Props {
  image?: string;
  title?: string;
  discountPercent?: number;
  onPress?: () => void;
}

export const BannerMStyle3: React.FC<BannerMStyle3Props> = ({
  image = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
  title = 'Grab \nyours now',
  discountPercent = 50,
  onPress,
}) => {
  return (
    <BannerM image={image} onPress={onPress}>
      <View style={styles.mRowContainer}>
        <View style={styles.mTextCol}>
          <View style={styles.whitePill}>
            <AppText style={styles.whitePillText}>{`${discountPercent}% off`}</AppText>
          </View>
          <AppText style={[styles.mDisplayTitle, { marginTop: 8 }]}>
            {title.toUpperCase()}
          </AppText>
        </View>
        <CircularArrowButton onPress={onPress} />
      </View>
    </BannerM>
  );
};

// -------------------------------------------------------------
// 4. Banner M Style 4 (Summer Sale Special Offer)
// -------------------------------------------------------------
interface BannerMStyle4Props {
  image?: string;
  title?: string;
  subtitle?: string;
  discountPercent?: number;
  onPress?: () => void;
}

export const BannerMStyle4: React.FC<BannerMStyle4Props> = ({
  image = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
  title = 'SUMMER \nSALE',
  subtitle = 'SPECIAL OFFER',
  discountPercent = 80,
  onPress,
}) => {
  return (
    <BannerM image={image} onPress={onPress}>
      <View style={styles.mRowContainer}>
        <View style={styles.mTextCol}>
          {subtitle && (
            <View style={styles.whitePill}>
              <AppText style={styles.whitePillText}>{subtitle}</AppText>
            </View>
          )}
          <AppText style={[styles.mDisplayTitle, { marginTop: 6 }]}>
            {title.toUpperCase()}
          </AppText>
          <AppText style={styles.mSmallCapsBottom}>
            {`UP TO ${discountPercent}% OFF`}
          </AppText>
        </View>
        <CircularArrowButton onPress={onPress} />
      </View>
    </BannerM>
  );
};

// -------------------------------------------------------------
// 5. Banner S Style 1 (New Arrival Mid-page Banner)
// -------------------------------------------------------------
interface BannerSStyle1Props {
  image?: string;
  title?: string;
  subtitle?: string;
  discountPercent?: number;
  onPress?: () => void;
}

export const BannerSStyle1: React.FC<BannerSStyle1Props> = ({
  image = 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
  title = 'New \narrival',
  subtitle = 'SPECIAL OFFER',
  discountPercent = 50,
  onPress,
}) => {
  return (
    <BannerS image={image} onPress={onPress}>
      <View style={styles.sRowContainer}>
        <View style={styles.mTextCol}>
          <AppText style={styles.sDisplayTitle}>{title.toUpperCase()}</AppText>
          {subtitle && (
            <AppText style={styles.sSubtitle}>{subtitle.toUpperCase()}</AppText>
          )}
        </View>
        <CircularArrowButton onPress={onPress} />
      </View>
      <View style={styles.topCenterTag}>
        <BannerDiscountTag percentage={discountPercent} height={54} />
      </View>
    </BannerS>
  );
};

// -------------------------------------------------------------
// 6. Banner S Style 5 (Black Friday Bottom Banner)
// -------------------------------------------------------------
interface BannerSStyle5Props {
  image?: string;
  title?: string;
  subtitle?: string;
  bottomText?: string;
  onPress?: () => void;
}

export const BannerSStyle5: React.FC<BannerSStyle5Props> = ({
  image = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=80',
  title = 'Black \nfriday',
  subtitle = '50% Off',
  bottomText = 'COLLECTION',
  onPress,
}) => {
  return (
    <BannerS image={image} onPress={onPress}>
      <View style={styles.sRowContainer}>
        <View style={styles.mTextCol}>
          {subtitle && (
            <View style={styles.whitePill}>
              <AppText style={styles.whitePillText}>{subtitle}</AppText>
            </View>
          )}
          <AppText style={[styles.sDisplayTitle, { marginTop: 4 }]}>
            {title.toUpperCase()}
          </AppText>
          {bottomText && (
            <AppText style={styles.sSmallCapsBottom}>
              {bottomText.toUpperCase()}
            </AppText>
          )}
        </View>
        <View style={styles.miniRightWrapper}>
          <MiniRightIcon color="#FFFFFF" size={28} />
        </View>
      </View>
    </BannerS>
  );
};

// Reusable Circular White Button from Flutter banners
function CircularArrowButton({ onPress }: { onPress?: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={styles.circleBtn}
    >
      <ArrowRightIcon color="#000000" size={18} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // M1 Styles
  m1Container: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  m1Title: {
    fontFamily: 'GrandisExtended-Bold',
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 30,
    width: '80%',
    marginTop: 12,
  },
  m1CtaWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  m1CtaText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  m1CtaUnderline: {
    width: 64,
    height: 2,
    backgroundColor: '#FFFFFF',
    marginTop: 4,
  },

  // Row Layout for M2-M4 and S1-S5
  mRowContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  sRowContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  mTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  mDisplayTitle: {
    fontFamily: 'GrandisExtended-Black',
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 29,
  },
  mSubtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  sDisplayTitle: {
    fontFamily: 'GrandisExtended-Black',
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  sSubtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  mSmallCapsBottom: {
    fontFamily: 'GrandisExtended-Bold',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  sSmallCapsBottom: {
    fontFamily: 'GrandisExtended-Bold',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
    letterSpacing: 0.5,
  },
  whitePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
  },
  whitePillText: {
    color: 'rgba(0, 0, 0, 0.7)',
    fontWeight: '700',
    fontSize: 11,
  },
  topCenterTag: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    zIndex: 10,
  },
  circleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  miniRightWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
});
