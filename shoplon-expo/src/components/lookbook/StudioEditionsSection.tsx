// Shoplon Expo - "Studio & Editions" Atelier Craftsmanship Story Section
// Inspired by Zara Studio, Zara Origins, and Massimo Dutti Limited Edition

import React from 'react';
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { STUDIO_CRAFT_STORIES, StudioCraftStory } from '../../data/products';
import { MiniRightIcon } from '../icons/HomeIcons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CRAFT_CARD_WIDTH = SCREEN_WIDTH * 0.78;
const CRAFT_CARD_HEIGHT = CRAFT_CARD_WIDTH * 1.25;

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function CraftStoryCard({ story }: { story: StudioCraftStory }) {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 260 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 260 });
  };

  const handlePress = () => {
    router.push({
      pathname: '/on-sale',
      params: {
        title: story.fabricTitle.toUpperCase(),
        category: story.categoryKey,
      },
    });
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.92}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.card, animStyle]}
    >
      <Image
        source={{ uri: story.image }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardOverlay} />

      {/* Top Provenance & Badge Row */}
      <View style={styles.cardTopRow}>
        <View style={styles.badgePill}>
          <AppText style={styles.badgePillText}>{story.badge}</AppText>
        </View>
        <AppText style={styles.originText}>{story.origin.toUpperCase()}</AppText>
      </View>

      {/* Bottom Fabrication Details */}
      <View style={styles.cardBottom}>
        <AppText style={styles.headlineTitle}>{story.title}</AppText>
        <AppText style={styles.fabricTitle}>{story.fabricTitle}</AppText>
        <AppText style={styles.description} numberOfLines={2}>
          {story.description}
        </AppText>

        <View style={styles.ctaRow}>
          <AppText style={styles.ctaText}>EXPLORE ATELIER PIECES</AppText>
          <MiniRightIcon color="#FFFFFF" size={13} />
        </View>
      </View>
    </AnimatedTouchable>
  );
}

export const StudioEditionsSection: React.FC = () => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.header}>
        <AppText
          style={[
            styles.overline,
            { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#8A8A93' },
          ]}
        >
          ATELIER SAVOIR-FAIRE
        </AppText>
        <AppText style={[styles.heading, { color: colors.text }]}>
          Studio & Craft Editions
        </AppText>
        <AppText
          style={[
            styles.subheading,
            { color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#737378' },
          ]}
        >
          Traceable provenance and pure natural fabrications from certified European mills.
        </AppText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {STUDIO_CRAFT_STORIES.map((story, idx) => (
          <View
            key={story.id}
            style={{
              marginLeft: idx === 0 ? 16 : 12,
              marginRight: idx === STUDIO_CRAFT_STORIES.length - 1 ? 16 : 0,
            }}
          >
            <CraftStoryCard story={story} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    marginVertical: 18,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  overline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 3,
  },
  subheading: {
    fontSize: 12,
    lineHeight: 16,
  },
  scrollList: {
    paddingVertical: 4,
  },
  card: {
    width: CRAFT_CARD_WIDTH,
    height: CRAFT_CARD_HEIGHT,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111116',
    borderWidth: 0.5,
    borderColor: 'rgba(197, 168, 128, 0.28)',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  cardImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 15, 0.44)',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    zIndex: 2,
  },
  badgePill: {
    backgroundColor: 'rgba(17, 17, 22, 0.85)',
    borderWidth: 0.5,
    borderColor: '#C5A880',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 2,
  },
  badgePillText: {
    color: '#F5EFE6',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.0,
  },
  originText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  cardBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    zIndex: 2,
  },
  headlineTitle: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  fabricTitle: {
    fontFamily: 'GrandisExtended-Medium',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  description: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 12,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
