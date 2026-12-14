package com.safeher.api.alert;

import com.safeher.api.contact.EmergencyContact;
import com.safeher.api.mail.MailDeliveryService;
import com.safeher.api.user.User;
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

    public Map<String, Object> sendAlert(SosAlert alert, List<EmergencyContact> contacts) {
        boolean configured = mailDelivery.isConfigured();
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
                            buildSubject(alert), buildText(alert, contact));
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
        summary.put("results", results);
        return summary;
    }

    private String buildSubject(SosAlert alert) {
        return "SafeHer SOS: Emergency alert from " + alert.getUser().getFullName();
    }

    private String buildText(SosAlert alert, EmergencyContact contact) {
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
                + "Please contact them and call local emergency services if needed.\n"
                + "This email was sent by SafeHer to your registered emergency contact address.";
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
