function validateName(name) {
  if (!name || name.trim().length < 20) return 'Name must be at least 20 characters';
  if (name.trim().length > 60) return 'Name must be at most 60 characters';
  return null;
}

function validateEmail(email) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address';
  return null;
}

function validatePassword(password) {
  if (!password || password.length < 8 || password.length > 16)
    return 'Password must be 8–16 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[!@#$%^&*()\-_=+\[\]{};':",.<>/?\\|`~]/.test(password))
    return 'Password must contain at least one special character';
  return null;
}

function validateAddress(address) {
  if (address && address.length > 400) return 'Address must be at most 400 characters';
  return null;
}

module.exports = { validateName, validateEmail, validatePassword, validateAddress };
