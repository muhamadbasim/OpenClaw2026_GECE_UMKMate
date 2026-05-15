/**
 * UMKMate Biver Agent — Fallback Generator
 *
 * Generates a WhatsApp fallback URL when Biver API fails.
 * Format: https://wa.me/{phone}?text={encoded_message}
 */
export function generateWhatsAppFallbackUrl(phoneNumber, businessName, productDescription) {
    // Strip non-numeric characters from phone number (keep leading +)
    const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
    const message = [
        `Halo! Saya tertarik dengan produk dari ${businessName}.`,
        ``,
        `Produk: ${productDescription}`,
        ``,
        `Mohon info lebih lanjut. Terima kasih!`,
    ].join('\n');
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}
//# sourceMappingURL=fallback.js.map