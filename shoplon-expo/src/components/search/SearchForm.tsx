// Shoplon Expo - Replicated SearchForm Component
// Source: Flutter lib/screens/search/views/components/search_form.dart

import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { SearchIcon } from '../icons/NavIcons';
import { FilterIcon } from '../icons/ProductIcons';

interface SearchFormProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  onFilterPress?: () => void;
  autoFocus?: boolean;
  editable?: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  value,
  onChangeText,
  onSubmitEditing,
  onFilterPress,
  autoFocus = false,
  editable = true,
}) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const handleContainerPress = () => {
    if (!editable) {
      router.push('/search');
    }
  };

  const handleFilter = () => {
    if (onFilterPress) {
      onFilterPress();
    } else {
      router.push('/search');
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={editable ? 1 : 0.85}
      onPress={handleContainerPress}
      style={[
        styles.container,
        {
          borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#E8E8E9',
          backgroundColor: isDark ? '#1C1C25' : '#FFFFFF',
        },
      ]}
    >
      {/* Prefix Search Icon */}
      <View style={styles.prefixIcon}>
        <SearchIcon color={isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)'} size={20} />
      </View>

      {/* Input Field (pointerEvents="none" when non-editable so Android passes taps to container) */}
      <View
        style={{ flex: 1, height: '100%' }}
        pointerEvents={editable ? 'auto' : 'none'}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          placeholder="Find something..."
          placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : '#A2A2A5'}
          autoFocus={autoFocus}
          editable={editable}
          returnKeyType="search"
          style={[
            styles.input,
            { color: colors.text },
          ]}
        />
      </View>

      {/* Suffix Divider + Filter Button */}
      <View style={styles.suffixWrapper}>
        <View
          style={[
            styles.verticalDivider,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E8E8E9' },
          ]}
        />
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleFilter}
          style={styles.filterButton}
        >
          <FilterIcon color={colors.text} size={20} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  prefixIcon: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 14,
    height: '100%',
    paddingVertical: 0,
  },
  suffixWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  verticalDivider: {
    width: 1,
    height: 24,
    marginHorizontal: 4,
  },
  filterButton: {
    paddingHorizontal: 8,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
