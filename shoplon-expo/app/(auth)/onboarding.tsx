// Shoplon Expo - Onboarding Screen (Migrated from Flutter OnBordingScreen)

import React, { useState, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import PagerView from 'react-native-pager-view';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AppText } from '../../src/components/AppText';
import { OnboardingIndicator } from '../../src/components/auth/OnboardingIndicator';
import { ArrowRightIcon } from '../../src/components/icons/AuthIcons';
import { ILLUSTRATIONS } from '../../src/assets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardSlide {
  title: string;
  description: string;
  imageLight: any;
  imageDark: any;
}

const ONBOARD_DATA: OnboardSlide[] = [
  {
    title: 'Find the item you’ve \nbeen looking for',
    description:
      'Here you’ll see rich varieties of goods, carefully classified for seamless browsing experience.',
    imageLight: ILLUSTRATIONS.onboarding[0].light,
    imageDark: ILLUSTRATIONS.onboarding[0].dark,
  },
  {
    title: 'Get those shopping \nbags filled',
    description:
      'Add any item you want to your cart, or save it on your wishlist, so you don’t miss it in your future purchases.',
    imageLight: ILLUSTRATIONS.onboarding[1].light,
    imageDark: ILLUSTRATIONS.onboarding[1].dark,
  },
  {
    title: 'Fast & secure \npayment',
    description: 'There are many payment options available for your ease.',
    imageLight: ILLUSTRATIONS.onboarding[2].light,
    imageDark: ILLUSTRATIONS.onboarding[2].dark,
  },
  {
    title: 'Package tracking',
    description:
      'In particular, Shoplon can pack your orders, and help you seamlessly manage your shipments.',
    imageLight: ILLUSTRATIONS.onboarding[3].light,
    imageDark: ILLUSTRATIONS.onboarding[3].dark,
  },
  {
    title: 'Nearby stores',
    description:
      'Easily track nearby shops, browse through their items and get information about their prodcuts.',
    imageLight: ILLUSTRATIONS.onboarding[4].light,
    imageDark: ILLUSTRATIONS.onboarding[4].dark,
  },
];

export default function OnboardingScreen() {
  const { colors, isDark } = useTheme();
  const { completeOnboarding } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pagerRef = useRef<PagerView>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const handleNext = async () => {
    if (currentPage < ONBOARD_DATA.length - 1) {
      pagerRef.current?.setPage(currentPage + 1);
    } else {
      await completeOnboarding();
      router.replace('/(auth)/login');
    }
  };

  const handleSkip = async () => {
    await completeOnboarding();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Top Bar with Skip Action */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.spacer} />
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleSkip}
          style={styles.skipButton}
          accessibilityLabel="Skip onboarding"
        >
          <AppText variant="bodyLarge" color={colors.text}>
            Skip
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Pager Slides */}
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
      >
        {ONBOARD_DATA.map((slide, index) => {
          const isTextOnTop = index % 2 !== 0; // Alternating layout from Flutter source
          const imageSource = isDark ? slide.imageDark : slide.imageLight;

          return (
            <View key={index} style={styles.slideContainer}>
              <View style={styles.contentFlex}>
                {isTextOnTop ? (
                  <>
                    <View style={styles.textBlock}>
                      <AppText variant="pageTitle" align="center" style={styles.title}>
                        {slide.title}
                      </AppText>
                      <AppText
                        variant="bodyMedium"
                        color={colors.textSecondary}
                        align="center"
                        style={styles.description}
                      >
                        {slide.description}
                      </AppText>
                    </View>
                    <View style={styles.imageBlock}>
                      <Image source={imageSource} style={styles.illustration} resizeMode="contain" />
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.imageBlock}>
                      <Image source={imageSource} style={styles.illustration} resizeMode="contain" />
                    </View>
                    <View style={styles.textBlock}>
                      <AppText variant="pageTitle" align="center" style={styles.title}>
                        {slide.title}
                      </AppText>
                      <AppText
                        variant="bodyMedium"
                        color={colors.textSecondary}
                        align="center"
                        style={styles.description}
                      >
                        {slide.description}
                      </AppText>
                    </View>
                  </>
                )}
              </View>
            </View>
          );
        })}
      </PagerView>

      {/* Bottom Controls: Indicators + Circular Next Action */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <OnboardingIndicator count={ONBOARD_DATA.length} activeIndex={currentPage} />

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleNext}
          style={[styles.nextCircleButton, { backgroundColor: colors.primary }]}
          accessibilityLabel="Next slide"
        >
          <ArrowRightIcon size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  spacer: {
    flex: 1,
  },
  skipButton: {
    padding: 8,
  },
  pager: {
    flex: 1,
  },
  slideContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  contentFlex: {
    flex: 1,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  imageBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 250,
  },
  illustration: {
    width: '100%',
    height: 250,
  },
  textBlock: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    marginBottom: 16,
  },
  description: {
    maxWidth: 320,
    lineHeight: 22,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  nextCircleButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
});
