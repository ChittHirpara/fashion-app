import React, { useState, useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { X, Check } from 'lucide-react-native';
import { Address } from '../../types/order';
import { colors, fonts, fontSizes, letterSpacing, spacing } from '../../theme';

interface AddressModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (address: Omit<Address, '_id'>) => Promise<boolean>;
  initialAddress?: Address | null;
}

const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

export const AddressModal: React.FC<AddressModalProps> = ({
  visible,
  onClose,
  onSave,
  initialAddress,
}) => {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialAddress) {
      setFullName(initialAddress.fullName || '');
      setPhoneNumber(initialAddress.phoneNumber || '');
      setAddressLine(initialAddress.addressLine || '');
      setCity(initialAddress.city || '');
      setState(initialAddress.state || '');
      setPostalCode(initialAddress.postalCode || '');
      setCountry(initialAddress.country || 'India');
      setIsDefault(!!initialAddress.isDefault);
    } else {
      setFullName('');
      setPhoneNumber('');
      setAddressLine('');
      setCity('');
      setState('');
      setPostalCode('');
      setCountry('India');
      setIsDefault(false);
    }
  }, [initialAddress, visible]);

  const handleSubmit = async () => {
    if (!fullName.trim()) {
      Alert.alert('Validation Error', 'Please enter recipient full name');
      return;
    }
    if (!PHONE_REGEX.test(phoneNumber.trim())) {
      Alert.alert(
        'Validation Error',
        'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9'
      );
      return;
    }
    if (!addressLine.trim()) {
      Alert.alert('Validation Error', 'Please enter delivery address line');
      return;
    }
    if (!city.trim()) {
      Alert.alert('Validation Error', 'Please enter city');
      return;
    }
    if (!state.trim()) {
      Alert.alert('Validation Error', 'Please enter state');
      return;
    }
    if (!PINCODE_REGEX.test(postalCode.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid 6-digit Indian PIN code');
      return;
    }

    setSaving(true);
    const success = await onSave({
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim() || 'India',
      isDefault,
    });
    setSaving(false);

    if (success) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {initialAddress ? 'EDIT DELIVERY ADDRESS' : 'NEW DELIVERY ADDRESS'}
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <X size={20} color={colors.shopPrimaryText} />
            </Pressable>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>FULL NAME *</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g. Elena Rostova"
                placeholderTextColor={colors.shopSecondaryText}
              />
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>10-DIGIT MOBILE NUMBER *</Text>
              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                maxLength={10}
                placeholder="e.g. 9876543210"
                placeholderTextColor={colors.shopSecondaryText}
              />
            </View>

            {/* Address Line */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>STREET ADDRESS & FLAT / APARTMENT *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={addressLine}
                onChangeText={setAddressLine}
                multiline
                numberOfLines={2}
                placeholder="e.g. 42 Atelier Boulevard, Bandra West"
                placeholderTextColor={colors.shopSecondaryText}
              />
            </View>

            {/* City & State Row */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: spacing.sm }]}>
                <Text style={styles.label}>CITY *</Text>
                <TextInput
                  style={styles.input}
                  value={city}
                  onChangeText={setCity}
                  placeholder="e.g. Mumbai"
                  placeholderTextColor={colors.shopSecondaryText}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>STATE *</Text>
                <TextInput
                  style={styles.input}
                  value={state}
                  onChangeText={setState}
                  placeholder="e.g. Maharashtra"
                  placeholderTextColor={colors.shopSecondaryText}
                />
              </View>
            </View>

            {/* PIN Code & Country Row */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: spacing.sm }]}>
                <Text style={styles.label}>6-DIGIT PIN CODE *</Text>
                <TextInput
                  style={styles.input}
                  value={postalCode}
                  onChangeText={setPostalCode}
                  keyboardType="numeric"
                  maxLength={6}
                  placeholder="e.g. 400050"
                  placeholderTextColor={colors.shopSecondaryText}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>COUNTRY</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.shopSecondaryBackground }]}
                  value={country}
                  editable={false}
                />
              </View>
            </View>

            {/* Make Default Toggle */}
            <Pressable
              style={styles.checkboxRow}
              onPress={() => setIsDefault(!isDefault)}
            >
              <View style={[styles.checkbox, isDefault && styles.checkboxActive]}>
                {isDefault && <Check size={12} color={colors.white} />}
              </View>
              <Text style={styles.checkboxLabel}>
                Set as my default delivery destination
              </Text>
            </Pressable>

            {/* Action Buttons */}
            <Pressable
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSubmit}
              disabled={saving}
            >
              <Text style={styles.saveBtnText}>
                {saving ? 'SAVING...' : 'SAVE DELIVERY ADDRESS'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.shopBackground,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxHeight: '88%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.shopBorder,
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.shopPrimaryText,
    letterSpacing: letterSpacing.wide,
  },
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    paddingBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.shopSecondaryText,
    letterSpacing: letterSpacing.wider,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.shopBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
    backgroundColor: colors.shopBackground,
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: colors.shopBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: colors.shopBackground,
  },
  checkboxActive: {
    backgroundColor: colors.shopPrimaryText,
    borderColor: colors.shopPrimaryText,
  },
  checkboxLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.shopPrimaryText,
  },
  saveBtn: {
    backgroundColor: colors.shopPrimaryText,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: letterSpacing.wider,
  },
});
