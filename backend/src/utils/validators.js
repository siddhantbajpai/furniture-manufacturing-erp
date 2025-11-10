// ==================== VALIDATION UTILITIES ====================
// Proper validation functions

/**
 * Validate Email
 * Checks proper email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
function validateEmail(email) {
  if (!email) return false
  
  // Regex pattern:
  // ^[^\s@]+ = Start with non-space, non-@ characters
  // @ = Must have @
  // [^\s@]+ = Domain name (non-space, non-@)
  // \. = Must have dot
  // [^\s@]+$ = Extension (com, in, etc)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  return emailRegex.test(email)
}

/**
 * Validate Phone Number
 * Indian phone: 10 digits
 * @param {string} phone - Phone number
 * @returns {boolean} - True if valid
 */
function validatePhone(phone) {
  if (!phone) return false
  
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '')
  
  // Must be exactly 10 digits
  return cleaned.length === 10
}

/**
 * Clean Phone Number
 * Remove spaces, dashes, brackets
 * @param {string} phone - Phone number
 * @returns {string} - Cleaned phone
 */
function cleanPhone(phone) {
  if (!phone) return ''
  return phone.replace(/\D/g, '')
}

/**
 * Validate GST Number
 * Format: 22AAAAA0000A1Z5
 * @param {string} gst - GST number
 * @returns {boolean} - True if valid
 */
function validateGST(gst) {
  if (!gst) return false
  
  // GST format: 15 characters
  // 2 digits (state code) + 10 chars (PAN) + 1 digit + 1 char + 1 digit
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  
  return gstRegex.test(gst.toUpperCase())
}

/**
 * Validate PAN Number
 * Format: AAAAA0000A
 * @param {string} pan - PAN number
 * @returns {boolean} - True if valid
 */
function validatePAN(pan) {
  if (!pan) return false
  
  // PAN format: 5 letters + 4 digits + 1 letter
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
  
  return panRegex.test(pan.toUpperCase())
}

/**
 * Validate Pincode
 * Indian pincode: 6 digits
 * @param {string} pincode - Pincode
 * @returns {boolean} - True if valid
 */
function validatePincode(pincode) {
  if (!pincode) return false
  
  const cleaned = pincode.replace(/\D/g, '')
  return cleaned.length === 6
}

/**
 * Sanitize String
 * Remove extra spaces, trim
 * @param {string} str - Input string
 * @returns {string} - Cleaned string
 */
function sanitizeString(str) {
  if (!str) return ''
  
  return str
    .trim()                          // Remove leading/trailing spaces
    .replace(/\s+/g, ' ')           // Replace multiple spaces with single
}

/**
 * Validate Required Fields
 * Check if all required fields are present
 * @param {object} data - Data object
 * @param {array} requiredFields - Array of required field names
 * @returns {object} - {valid: boolean, missing: array}
 */
function validateRequiredFields(data, requiredFields) {
  const missing = []
  
  for (const field of requiredFields) {
    if (!data[field] || data[field].toString().trim() === '') {
      missing.push(field)
    }
  }
  
  return {
    valid: missing.length === 0,
    missing
  }
}

// ==================== EXPORT ====================
module.exports = {
  validateEmail,
  validatePhone,
  cleanPhone,
  validateGST,
  validatePAN,
  validatePincode,
  sanitizeString,
  validateRequiredFields
}