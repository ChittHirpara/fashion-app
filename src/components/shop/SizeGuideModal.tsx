import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ruler, X } from 'lucide-react-native';
import { SizeGuideItem } from '../../types/shop';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../theme';

interface SizeGuideModalProps {
  visible: boolean;
  onClose: () => void;
  category?: string;
  sizeGuide?: SizeGuideItem[];
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  visible,
  onClose,
  category = 'clothing',
  sizeGuide = [],
}) => {
  const insets = useSafeAreaInsets();

  const isShoes = category === 'shoes';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheetContainer,
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
        >
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.headerTitleWrap}>
              <Ruler size={18} color={colors.accentDark} />
              <Text style={styles.sheetTitle}>ATELIER SIZE GUIDE</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close size guide"
            >
              <X size={22} color={colors.shopPrimaryText} strokeWidth={1.8} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.tableIntro}>
              All garment measurements are listed in centimetres. We recommend selecting your standard size for an effortless tailored drape.
            </Text>

            {/* Measurement Table */}
            <View style={styles.tableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.thCell, styles.sizeCol]}>SIZE</Text>
                {isShoes ? (
                  <>
                    <Text style={styles.thCell}>FOOT LENGTH</Text>
                    <Text style={styles.thCell}>EU</Text>
                    <Text style={styles.thCell}>UK</Text>
                    <Text style={styles.thCell}>US</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.thCell}>CHEST</Text>
                    <Text style={styles.thCell}>WAIST</Text>
                    <Text style={styles.thCell}>HIPS</Text>
                    <Text style={styles.thCell}>LENGTH</Text>
                  </>
                )}
              </View>

              {sizeGuide.map((item, idx) => (
                <View
                  key={item.size}
                  style={[
                    styles.tableRow,
                    idx % 2 === 1 && styles.tableRowEven,
                  ]}
                >
                  <Text style={[styles.tdCell, styles.sizeCol, styles.tdCellBold]}>
                    {item.size}
                  </Text>
                  {isShoes ? (
                    <>
                      <Text style={styles.tdCell}>{item.length || '-'}</Text>
                      <Text style={styles.tdCell}>{item.bustChest || '-'}</Text>
                      <Text style={styles.tdCell}>{item.waist || '-'}</Text>
                      <Text style={styles.tdCell}>{item.hip || '-'}</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.tdCell}>{item.bustChest || '-'}</Text>
                      <Text style={styles.tdCell}>{item.waist || '-'}</Text>
                      <Text style={styles.tdCell}>{item.hip || '-'}</Text>
                      <Text style={styles.tdCell}>{item.length || '-'}</Text>
                    </>
                  )}
                </View>
              ))}
            </View>

            {/* How to Measure */}
            <View style={styles.howToSection}>
              <Text style={styles.sectionHeading}>HOW TO MEASURE</Text>
              <View style={styles.tipRow}>
                <Text style={styles.tipNum}>01</Text>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>CHEST / BUST</Text>
                  <Text style={styles.tipBody}>
                    Measure around the fullest part of your chest, keeping the tape horizontal under your arms.
                  </Text>
                </View>
              </View>

              <View style={styles.tipRow}>
                <Text style={styles.tipNum}>02</Text>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>NATURAL WAIST</Text>
                  <Text style={styles.tipBody}>
                    Measure around your natural waistline, usually the narrowest point above your hips.
                  </Text>
                </View>
              </View>

              <View style={styles.tipRow}>
                <Text style={styles.tipNum}>03</Text>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>HIPS</Text>
                  <Text style={styles.tipBody}>
                    Stand with your feet together and measure around the widest part of your hips.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheetContainer: {
    backgroundColor: colors.shopBackground,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '82%',
    paddingTop: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  tableIntro: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  tableCard: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
  },
  thCell: {
    flex: 1,
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.shopPrimaryText,
    textAlign: 'center',
    letterSpacing: letterSpacing.wider,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tableRowEven: {
    backgroundColor: '#FAFAFA',
  },
  sizeCol: {
    flex: 0.8,
  },
  tdCell: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.shopPrimaryText,
    textAlign: 'center',
  },
  tdCellBold: {
    fontFamily: fonts.sans.bold,
  },
  howToSection: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  sectionHeading: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wider,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  tipNum: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.accentDark,
    lineHeight: 20,
    width: 24,
  },
  tipTextWrap: {
    flex: 1,
  },
  tipTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
    marginBottom: 2,
  },
  tipBody: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.shopSecondaryText,
    lineHeight: 17,
  },
});
