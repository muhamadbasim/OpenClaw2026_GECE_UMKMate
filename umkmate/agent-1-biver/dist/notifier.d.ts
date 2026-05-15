/**
 * UMKMate Biver Agent — WhatsApp Notifier
 *
 * Sends WhatsApp notifications to UMKM owners on failure.
 * Non-blocking: notification failures are logged but don't affect the main flow.
 * 5-second timeout.
 */
import type { NotificationResult, NotifierConfig } from './types.js';
export declare function sendWhatsAppNotification(phoneNumber: string, message: string, config: NotifierConfig): Promise<NotificationResult>;
/**
 * Build a failure notification message for the UMKM owner.
 */
export declare function buildFailureMessage(businessName: string, failureReason: string): string;
//# sourceMappingURL=notifier.d.ts.map