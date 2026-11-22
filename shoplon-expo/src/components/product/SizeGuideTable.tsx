// Shoplon Expo - Replicated SizeGuideTable Component
// Exact measurements from Flutter lib/screens/product/views/components/inches_size_table.dart
// Supports both Inches and Centimeters unit switching

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../AppText';

interface SizeGuideTableProps {
  initialUnit?: 'in' | 'cm';
}

const INCHES_DATA = [
  { label: 'S', size: '2-4', bust: '32', waist: '23-25', hips: '34-35' },
  { label: 'M', size: '6-8', bust: '34', waist: '26-27', hips: '36-39' },
  { label: 'L', size: '9-10', bust: '36', waist: '28-30', hips: '40-42' },
  { label: 'XL', size: '11-12', bust: '38', waist: '31-33', hips: '40-44' },
];

const CM_DATA = [
  { label: 'S', size: '32-34', bust: '81', waist: '58-63', hips: '86-89' },
  { label: 'M', size: '36-38', bust: '86', waist: '66-69', hips: '91-99' },
  { label: 'L', size: '40-42', bust: '91', waist: '71-76', hips: '101-107' },
  { label: 'XL', size: '44-46', bust: '97', waist: '79-84', hips: '101-112' },
];

export const SizeGuideTable: React.FC<SizeGuideTableProps> = ({ initialUnit = 'in' }) => {
  const { colors, isDark } = useTheme();
  const [unit, setUnit] = useState<'in' | 'cm'>(initialUnit);

  const rows = unit === 'in' ? INCHES_DATA : CM_DATA;

  return (
    <View style={styles.container}>
      {/* Unit Switcher Pills */}
      <View style={styles.unitSwitcherRow}>
        <AppText style={[styles.switchLabel, { color: colors.textSecondary }]}>
          Unit measurement:
        </AppText>
        <View style={styles.pillsContainer}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setUnit('in')}
            style={[
              styles.unitPill,
              unit === 'in' && { backgroundColor: colors.primary },
            ]}
          >
            <AppText
              style={[
                styles.unitPillText,
                { color: unit === 'in' ? '#FFFFFF' : colors.text },
              ]}
            >
              Inches (in)
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setUnit('cm')}
            style={[
              styles.unitPill,
              unit === 'cm' && { backgroundColor: colors.primary },
            ]}
          >
            <AppText
              style={[
                styles.unitPillText,
                { color: unit === 'cm' ? '#FFFFFF' : colors.text },
              ]}
            >
              Centimeters (cm)
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Replicated DataTable */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View
          style={[
            styles.tableWrapper,
            {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E8E8E9',
              backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
            },
          ]}
        >
          {/* Header Row */}
          <View
            style={[
              styles.tableRow,
              styles.headerRow,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(0, 0, 0, 0.03)',
              },
            ]}
          >
            <AppText style={[styles.cell, styles.colAlpha, styles.headerText, { color: colors.text }]}>
              {''}
            </AppText>
            <AppText style={[styles.cell, styles.colStd, styles.headerText, { color: colors.text }]}>
              Size
            </AppText>
            <AppText style={[styles.cell, styles.colStd, styles.headerText, { color: colors.text }]}>
              Bust
            </AppText>
            <AppText style={[styles.cell, styles.colStd, styles.headerText, { color: colors.text }]}>
              Waist
            </AppText>
            <AppText style={[styles.cell, styles.colStd, styles.headerText, { color: colors.text }]}>
              Hips
            </AppText>
          </View>

          {/* Data Rows */}
          {rows.map((r, idx) => (
            <View
              key={r.label}
              style={[
                styles.tableRow,
                idx < rows.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: isDark
                    ? 'rgba(255, 255, 255, 0.08)'
                    : '#F3F3F4',
                },
              ]}
            >
              <AppText
                style={[
                  styles.cell,
                  styles.colAlpha,
                  { color: colors.primary, fontWeight: '700' },
                ]}
              >
                {r.label}
              </AppText>
              <AppText style={[styles.cell, styles.colStd, { color: colors.text }]}>
                {r.size}
              </AppText>
              <AppText style={[styles.cell, styles.colStd, { color: colors.text }]}>
                {r.bust}
              </AppText>
              <AppText style={[styles.cell, styles.colStd, { color: colors.text }]}>
                {r.waist}
              </AppText>
              <AppText style={[styles.cell, styles.colStd, { color: colors.text }]}>
                {r.hips}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  unitSwitcherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  switchLabel: {
    fontSize: 12,
  },
  pillsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  unitPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(123, 97, 255, 0.3)',
  },
  unitPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tableWrapper: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 340,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  headerRow: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.08)',
  },
  headerText: {
    fontWeight: '700',
    fontSize: 12,
  },
  cell: {
    fontSize: 13,
    textAlign: 'center',
  },
  colAlpha: {
    width: 44,
  },
  colStd: {
    width: 74,
  },
});
