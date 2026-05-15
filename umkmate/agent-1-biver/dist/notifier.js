/**
 * UMKMate Biver Agent — WhatsApp Notifier
 *
 * Sends WhatsApp notifications to UMKM owners on failure.
 * Non-blocking: notification failures are logged but don't affect the main flow.
 * 5-second timeout.
 */
export async function sendWhatsAppNotification(phoneNumber, message, config) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
        const response = await fetch(`${config.whatsappApiUrl}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${config.whatsappApiToken}`,
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: phoneNumber.replace(/[^0-9]/g, ''),
                type: 'text',
                text: { body: message },
            }),
            signal: controller.signal,
        });
        if (!response.ok) {
            const body = await response.text().catch(() => 'unknown');
            return { sent: false, error: `HTTP ${response.status}: ${body}` };
        }
        return { sent: true };
    }
    catch (error) {
        const errorMessage = error instanceof DOMException && error.name === 'AbortError'
            ? 'WhatsApp notification timed out'
            : error instanceof Error
                ? error.message
                : 'Unknown error sending WhatsApp notification';
        return { sent: false, error: errorMessage };
    }
    finally {
        clearTimeout(timeout);
    }
}
/**
 * Build a failure notification message for the UMKM owner.
 */
export function buildFailureMessage(businessName, failureReason) {
    return [
        `⚠️ UMKMate — Pemberitahuan`,
        ``,
        `Halo! Pembuatan landing page untuk "${businessName}" mengalami kendala.`,
        ``,
        `Alasan: ${failureReason}`,
        ``,
        `Kami telah menyiapkan link WhatsApp sebagai alternatif sementara. ` +
            `Tim kami akan segera menindaklanjuti.`,
        ``,
        `Terima kasih atas kesabarannya! 🙏`,
    ].join('\n');
}
//# sourceMappingURL=notifier.js.map