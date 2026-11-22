// Shoplon Expo - Replicated ReviewCard Component
// Source: Flutter lib/components/review_card.dart

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';
import { StarFilledIcon } from '../icons/ProductIcons';

interface ReviewCardProps {
  rating?: number;
  numOfReviews?: number;
  numOfFiveStar?: number;
  numOfFourStar?: number;
  numOfThreeStar?: number;
  numOfTwoStar?: number;
  numOfOneStar?: number;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  rating = 4.3,
  numOfReviews = 128,
  numOfFiveStar = 80,
  numOfFourStar = 30,
  numOfThreeStar = 5,
  numOfTwoStar = 4,
  numOfOneStar = 1,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.cardContainer,
        {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.04)'
            : 'rgba(0, 0, 0, 0.035)',
        },
      ]}
    >
      {/* Left Column: Rating Score & Stars */}
      <View style={styles.leftCol}>
        <View style={styles.scoreRow}>
          <AppText style={[styles.largeScore, { color: colors.text }]}>
            {`${rating} `}
          </AppText>
          <AppText style={[styles.slashTotal, { color: colors.textSecondary }]}>
            /5
          </AppText>
        </View>

        <AppText style={[styles.basedText, { color: colors.textSecondary }]}>
          {`Based on ${numOfReviews} Reviews`}
        </AppText>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <View key={s} style={{ marginRight: 4 }}>
              <StarFilledIcon size={16} />
            </View>
          ))}
        </View>
      </View>

      {/* Right Column: Breakdown Progress Bars */}
      <View style={styles.rightCol}>
        <RateBar star={5} value={numOfFiveStar / numOfReviews} />
        <RateBar star={4} value={numOfFourStar / numOfReviews} />
        <RateBar star={3} value={numOfThreeStar / numOfReviews} />
        <RateBar star={2} value={numOfTwoStar / numOfReviews} />
        <RateBar star={1} value={numOfOneStar / numOfReviews} isLast />
      </View>
    </View>
  );
};

function RateBar({
  star,
  value,
  isLast = false,
}: {
  star: number;
  value: number;
  isLast?: boolean;
}) {
  const { isDark } = useTheme();
  const clamped = Math.min(Math.max(value, 0), 1);

  return (
    <View style={[styles.rateBarRow, { marginBottom: isLast ? 0 : 6 }]}>
      <AppText
        style={[
          styles.starLabel,
          { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#737378' },
        ]}
      >
        {`${star} Star`}
      </AppText>
      <View
        style={[
          styles.track,
          {
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.08)'
              : 'rgba(0, 0, 0, 0.06)',
          },
        ]}
      >
        <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
  },
  leftCol: {
    flex: 1,
    paddingRight: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  largeScore: {
    fontSize: 24,
    fontWeight: '700',
  },
  slashTotal: {
    fontSize: 16,
    fontWeight: '500',
  },
  basedText: {
    fontSize: 11,
    marginTop: 2,
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightCol: {
    flex: 1.2,
  },
  rateBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starLabel: {
    width: 44,
    fontSize: 10,
    fontWeight: '500',
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginLeft: 6,
  },
  fill: {
    height: '100%',
    backgroundColor: '#FFBA00',
    borderRadius: 3,
  },
});
