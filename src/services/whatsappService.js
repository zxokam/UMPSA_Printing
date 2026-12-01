// Personal printing contact via free WhatsApp Click-to-Chat.
// No document upload, no history: the student contacts the provider directly.
export function whatsappUrl(phoneNumber, message) {
  const digits = (phoneNumber || '').replace(/\D/g, '')
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

export function providerContactUrl(providerName, phoneNumber) {
  return whatsappUrl(
    phoneNumber,
    `Hello ${providerName}, I found your printing service on UMPSA Printing and would like to print a document.`
  )
}
