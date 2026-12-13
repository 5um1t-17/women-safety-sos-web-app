package com.safeher.api.mail;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class MailDeliveryService {
    private final RestClient brevoClient;
    private final ObjectProvider<JavaMailSender> smtpSenderProvider;
    private final String brevoApiKey;
    private final String senderEmail;

    public MailDeliveryService(ObjectProvider<JavaMailSender> smtpSenderProvider,
                               @Value("${BREVO_API_KEY:}") String brevoApiKey,
                               @Value("${EMAIL_USER:}") String senderEmail) {
        this.brevoClient = RestClient.builder().baseUrl("https://api.brevo.com/v3").build();
        this.smtpSenderProvider = smtpSenderProvider;
        this.brevoApiKey = brevoApiKey;
        this.senderEmail = senderEmail;
    }

    public boolean isConfigured() {
        return !senderEmail.isBlank() && (!brevoApiKey.isBlank() || smtpSenderProvider.getIfAvailable() != null);
    }

    public void send(String recipientEmail, String recipientName, String subject, String text) {
        if (!senderEmail.isBlank() && !brevoApiKey.isBlank()) {
            sendWithBrevo(recipientEmail, recipientName, subject, text);
            return;
        }

        JavaMailSender smtpSender = smtpSenderProvider.getIfAvailable();
        if (senderEmail.isBlank() || smtpSender == null) {
            throw new IllegalStateException("Email delivery is not configured");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(recipientEmail);
        message.setSubject(subject);
        message.setText(text);
        smtpSender.send(message);
    }

    private void sendWithBrevo(String recipientEmail, String recipientName, String subject, String text) {
        Map<String, Object> payload = Map.of(
                "sender", Map.of("name", "SafeHer", "email", senderEmail),
                "to", List.of(Map.of("email", recipientEmail, "name", recipientName)),
                "subject", subject,
                "textContent", text
        );

        brevoClient.post()
                .uri("/smtp/email")
                .header("api-key", brevoApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
    }
}
