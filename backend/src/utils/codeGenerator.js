const { v4: uuidv4 } = require('uuid')

function getDateString() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

function getShortUUID() {
  return uuidv4().split('-')[0].toUpperCase()
}

function generateClientCode() {
  return `CLI-${getDateString()}-${getShortUUID()}`
}

function generateOrderNumber() {
  return `ORD-${getDateString()}-${getShortUUID()}`
}

function generateMaterialCode() {
  return `MAT-${getDateString()}-${getShortUUID()}`
}

function generateJobNumber() {
  return `JOB-${getDateString()}-${getShortUUID()}`
}

function generateInvoiceNumber() {
  return `INV-${getDateString()}-${getShortUUID()}`
}

function generateDispatchNumber() {
  return `DISP-${getDateString()}-${getShortUUID()}`
}

function generatePaymentNumber() {
  return `PAY-${getDateString()}-${getShortUUID()}`
}

module.exports = {
  generateClientCode,
  generateOrderNumber,
  generateMaterialCode,
  generateJobNumber,
  generateInvoiceNumber,
  generateDispatchNumber,
  generatePaymentNumber
}