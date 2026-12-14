package com.safeher.api.alert;

import com.safeher.api.contact.EmergencyContact;
import com.safeher.api.mail.MailDeliveryService;
import com.safeher.api.mail.MailAttachment;
import com.safeher.api.user.User;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SosEmailNotificationService {
    private static final Logger logger = LoggerFactory.getLogger(SosEmailNotificationService.class);

    private final MailDeliveryService mailDelivery;

    public SosEmailNotificationService(MailDeliveryService mailDelivery) {
        this.mailDelivery = mailDelivery;
    }

    public Map<String, Object> sendAlert(SosAlert alert, List<EmergencyContact> contacts,
                                         List<MultipartFile> capturedImages) {
        boolean configured = mailDelivery.isConfigured();
        List<MailAttachment> attachments = capturedImages.stream().map(this::toAttachment).toList();
        List<Map<String, String>> results = new ArrayList<>();
        int accepted = 0;
        int failed = 0;
        int skipped = 0;

        for (EmergencyContact contact : contacts) {
            String status;
            if (!configured) {
                status = "not_configured";
                skipped++;
            } else {
                try {
                    mailDelivery.send(contact.getEmail(), contact.getContactName(),
                            buildSubject(alert), buildText(alert, contact, attachments.size()),
                            buildHtml(alert, contact, attachments.size()), attachments);
                    status = "accepted";
                    accepted++;
                } catch (RuntimeException exception) {
                    status = "failed";
                    failed++;
                    logger.warn("Unable to send SOS email for alert {} to emergency contact {} ({})",
                            alert.getId(), contact.getId(), describeFailure(exception));
                }
            }

            Map<String, String> result = new LinkedHashMap<>();
            result.put("contactName", contact.getContactName());
            result.put("status", status);
            results.add(result);
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("configured", configured);
        summary.put("totalContacts", contacts.size());
        summary.put("accepted", accepted);
        summary.put("failed", failed);
        summary.put("skipped", skipped);
        summary.put("photoCount", attachments.size());
        summary.put("results", results);
        return summary;
    }

    private String buildSubject(SosAlert alert) {
        return "SafeHer SOS: Emergency alert from " + alert.getUser().getFullName();
    }

    private String buildText(SosAlert alert, EmergencyContact contact, int photoCount) {
        User user = alert.getUser();
        String locationUrl = "https://www.google.com/maps?q=" + alert.getLatitude() + "," + alert.getLongitude();
        OffsetDateTime createdAt = alert.getCreatedAt() == null ? OffsetDateTime.now() : alert.getCreatedAt();
        return "Hello " + contact.getContactName() + ",\n\n"
                + user.getFullName() + " has triggered an SOS alert and may need immediate assistance.\n\n"
                + "Phone: " + user.getPhone() + "\n"
                + "Time: " + createdAt.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME) + "\n"
                + "Location: " + alert.getLatitude() + ", " + alert.getLongitude() + "\n"
                + "Open map: " + locationUrl + "\n\n"
                + "Message: " + (alert.getAlertMessage() == null ? "Emergency assistance requested." : alert.getAlertMessage()) + "\n\n"
                + (photoCount > 0 ? "Captured photo(s) attached: " + photoCount + "\n\n" : "No photo could be captured for this alert.\n\n")
                + "Please contact them and call local emergency services if needed.\n"
                + "This email was sent by SafeHer to your registered emergency contact address.";
    }

    private String buildHtml(SosAlert alert, EmergencyContact contact, int photoCount) {
        User user = alert.getUser();
        String locationUrl = "https://www.google.com/maps?q=" + alert.getLatitude() + "," + alert.getLongitude();
        OffsetDateTime createdAt = alert.getCreatedAt() == null ? OffsetDateTime.now() : alert.getCreatedAt();
        String photoMessage = photoCount > 0
                ? "📷 " + photoCount + " captured photo(s) are attached to this email."
                : "No photo could be captured for this alert.";
        return "<div style='margin:0;padding:24px;background:#f3f4f6;font-family:Arial,sans-serif;color:#172033'>"
                + "<div style='max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden'>"
                + "<div style='background:#ef3434;color:#fff;padding:24px;text-align:center;font-size:24px;font-weight:bold'>🚨 EMERGENCY SOS ALERT</div>"
                + "<div style='padding:26px 30px'>"
                + "<h2 style='margin:0 0 16px'>Emergency Alert from " + escape(user.getFullName()) + "</h2>"
                + "<p>" + escape(user.getFullName()) + " has triggered an SOS emergency alert and may need immediate assistance.</p>"
                + "<p><strong>Time:</strong> " + escape(createdAt.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)) + "</p>"
                + "<p><strong>Phone:</strong> " + escape(user.getPhone()) + "</p>"
                + "<p><strong>Location:</strong> " + alert.getLatitude() + ", " + alert.getLongitude() + "</p>"
                + "<p><strong>Message:</strong> " + escape(alert.getAlertMessage() == null ? "Emergency assistance requested." : alert.getAlertMessage()) + "</p>"
                + "<p><a href='" + locationUrl + "' style='display:inline-block;background:#ef3434;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none'>📍 View Location on Google Maps</a></p>"
                + "<p style='color:#c52222;font-weight:bold'>⚠️ This is an emergency situation. Please check on " + escape(user.getFullName()) + " immediately.</p>"
                + "<p>" + photoMessage + "</p>"
                + "</div></div></div>";
    }

    private MailAttachment toAttachment(MultipartFile image) {
        try {
            String extension = switch (image.getContentType()) {
                case "image/png" -> "png";
                case "image/webp" -> "webp";
                default -> "jpg";
            };
            return new MailAttachment("safeher-sos-photo-" + (System.nanoTime() & Long.MAX_VALUE) + "." + extension,
                    image.getContentType(), image.getBytes());
        } catch (java.io.IOException exception) {
            throw new IllegalStateException("Could not read SOS photo", exception);
        }
    }

    private String escape(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }

    private String describeFailure(RuntimeException exception) {
        if (exception instanceof org.springframework.web.client.RestClientResponseException response) {
            return "Email API HTTP " + response.getStatusCode().value();
        }
        Throwable rootCause = exception;
        while (rootCause.getCause() != null && rootCause.getCause() != rootCause) {
            rootCause = rootCause.getCause();
        }
        return rootCause.getClass().getSimpleName();
    }
}
