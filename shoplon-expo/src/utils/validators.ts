// Shoplon Design System - Form Validators (Preserved from Flutter constants.dart)

export const validateEmail = (email: string): string | null => {
  if (!email || !email.trim()) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Enter a valid email address';
  }
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'password must be at least 8 digits long';
  }
  if (!/(?=.*?[#?!@$%^&*-])/.test(password)) {
    return 'passwords must have at least one special character';
  }
  return null;
};

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string
): string | null => {
  if (!confirmPassword) {
    return 'Password confirmation is required';
  }
  if (password !== confirmPassword) {
    return 'passwords do not match';
  }
  return null;
};
