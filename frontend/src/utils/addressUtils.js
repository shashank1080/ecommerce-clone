/**
 * Indian PIN code: 6 digits only
 */
const PIN_REGEX = /^\d{6}$/;

export function isValidPostalCode(pin) {
  if (!pin || typeof pin !== 'string') return false;
  return PIN_REGEX.test(pin.trim());
}

/**
 * Verify postal code and fetch location (India - uses public API).
 * Returns { valid, state, city, error }.
 */
export async function verifyPostalCode(pin) {
  const trimmed = pin?.trim?.() ?? '';
  if (!PIN_REGEX.test(trimmed)) {
    return { valid: false, error: 'Enter a valid 6-digit PIN code' };
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${trimmed}`);
    const data = await res.json();
    if (!Array.isArray(data) || data[0]?.Status !== 'Success') {
      return { valid: false, error: 'PIN code not found' };
    }
    const postOffice = data[0]?.PostOffice?.[0];
    if (!postOffice) {
      return { valid: false, error: 'PIN code not found' };
    }
    return {
      valid: true,
      state: postOffice.State ?? '',
      city: postOffice.District ?? postOffice.Block ?? '',
    };
  } catch (err) {
    return { valid: false, error: 'Could not verify PIN. Check format (6 digits).' };
  }
}
