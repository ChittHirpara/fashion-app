const User = require('../models/User');

const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

/**
 * Validate address input fields
 */
const validateAddressInput = ({ fullName, phoneNumber, addressLine, city, state, postalCode }) => {
  if (!fullName || typeof fullName !== 'string' || fullName.trim().length === 0) {
    return 'Full name is required';
  }
  if (!phoneNumber || !PHONE_REGEX.test(phoneNumber.trim())) {
    return 'Please enter a valid 10-digit Indian phone number (starting with 6, 7, 8, or 9)';
  }
  if (!addressLine || typeof addressLine !== 'string' || addressLine.trim().length === 0) {
    return 'Delivery address line is required';
  }
  if (!city || typeof city !== 'string' || city.trim().length === 0) {
    return 'City is required';
  }
  if (!state || typeof state !== 'string' || state.trim().length === 0) {
    return 'State is required';
  }
  if (!postalCode || !PINCODE_REGEX.test(postalCode.trim())) {
    return 'Please enter a valid 6-digit Indian postal PIN code';
  }
  return null;
};

/**
 * @desc    Get user's saved delivery addresses
 * @route   GET /api/users/addresses
 * @access  Private
 */
exports.getAddresses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('addresses');
    res.status(200).json({
      success: true,
      addresses: user?.addresses || [],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add new delivery address
 * @route   POST /api/users/addresses
 * @access  Private
 */
exports.addAddress = async (req, res, next) => {
  try {
    const { fullName, phoneNumber, addressLine, city, state, postalCode, country = 'India', isDefault = false } = req.body;

    const validationError = validateAddressInput({ fullName, phoneNumber, addressLine, city, state, postalCode });
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const makeDefault = isDefault || user.addresses.length === 0;

    if (makeDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    const newAddress = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim() || 'India',
      isDefault: makeDefault,
    };

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Delivery address saved',
      address: user.addresses[user.addresses.length - 1],
      addresses: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update existing delivery address
 * @route   PUT /api/users/addresses/:addressId
 * @access  Private
 */
exports.updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const { fullName, phoneNumber, addressLine, city, state, postalCode, country = 'India', isDefault } = req.body;

    const validationError = validateAddressInput({ fullName, phoneNumber, addressLine, city, state, postalCode });
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    if (isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
      address.isDefault = true;
    }

    address.fullName = fullName.trim();
    address.phoneNumber = phoneNumber.trim();
    address.addressLine = addressLine.trim();
    address.city = city.trim();
    address.state = state.trim();
    address.postalCode = postalCode.trim();
    address.country = country.trim() || 'India';

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      address,
      addresses: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete delivery address
 * @route   DELETE /api/users/addresses/:addressId
 * @access  Private
 */
exports.deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const addressToDelete = user.addresses.id(addressId);
    if (!addressToDelete) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    const wasDefault = addressToDelete.isDefault;
    user.addresses = user.addresses.filter((addr) => addr._id.toString() !== addressId.toString());

    // If deleted address was default, make the first remaining address default
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      addresses: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Set address as default
 * @route   PATCH /api/users/addresses/:addressId/default
 * @access  Private
 */
exports.setDefaultAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const targetAddress = user.addresses.id(addressId);
    if (!targetAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === addressId.toString();
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Default address updated',
      addresses: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};
