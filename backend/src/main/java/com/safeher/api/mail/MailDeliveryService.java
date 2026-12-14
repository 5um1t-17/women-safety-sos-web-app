package com.safeher.api.mail;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Properties;

import java.util.List;
import java.util.Map;

@Service
public class MailDeliveryService {
    private final RestClient brevoClient;
    private final ObjectProvider<JavaMailSender> smtpSenderProvider;
    private final String brevoApiKey;
    private final String senderEmail;
    private final String gmailClientId;
    private final String gmailClientSecret;
    private final String gmailRefreshToken;
    private final RestClient googleOAuthClient;
    private final RestClient gmailClient;

    public MailDeliveryService(ObjectProvider<JavaMailSender> smtpSenderProvider,
                               @Value("${BREVO_API_KEY:}") String brevoApiKey,
                               @Value("${EMAIL_USER:}") String senderEmail,
                               @Value("${GMAIL_CLIENT_ID:}") String gmailClientId,
                               @Value("${GMAIL_CLIENT_SECRET:}") String gmailClientSecret,
                               @Value("${GMAIL_REFRESH_TOKEN:}") String gmailRefreshToken) {
        this.brevoClient = RestClient.builder().baseUrl("https://api.brevo.com/v3").build();
        this.googleOAuthClient = RestClient.builder().baseUrl("https://oauth2.googleapis.com").build();
        this.gmailClient = RestClient.builder().baseUrl("https://gmail.googleapis.com/gmail/v1").build();
        this.smtpSenderProvider = smtpSenderProvider;
        this.brevoApiKey = brevoApiKey;
        this.senderEmail = senderEmail;
        this.gmailClientId = gmailClientId;
        this.gmailClientSecret = gmailClientSecret;
        this.gmailRefreshToken = gmailRefreshToken;
    }

    public boolean isConfigured() {
        return isGmailConfigured() || (!senderEmail.isBlank()
                && (!brevoApiKey.isBlank() || smtpSenderProvider.getIfAvailable() != null));
    }

    public void send(String recipientEmail, String recipientName, String subject, String text) {
        send(recipientEmail, recipientName, subject, text, null, List.of());
    }

    public void send(String recipientEmail, String recipientName, String subject, String text,
                     String html, List<MailAttachment> attachments) {
        if (isGmailConfigured()) {
            sendWithGmailApi(recipientEmail, recipientName, subject, text, html, attachments);
            return;
        }

        if (!senderEmail.isBlank() && !brevoApiKey.isBlank()) {
            sendWithBrevo(recipientEmail, recipientName, subject, text, html, attachments);
            return;
        }

        JavaMailSender smtpSender = smtpSenderProvider.getIfAvailable();
        if (senderEmail.isBlank() || smtpSender == null) {
            throw new IllegalStateException("Email delivery is not configured");
        }

        try {
            var message = smtpSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, !attachments.isEmpty(), StandardCharsets.UTF_8.name());
            helper.setFrom(senderEmail, "SafeHer");
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            if (html == null || html.isBlank()) helper.setText(text);
            else helper.setText(text, html);
            addAttachments(helper, attachments);
            smtpSender.send(message);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not create the email message", exception);
        }
    }

    private boolean isGmailConfigured() {
        return !senderEmail.isBlank() && !gmailClientId.isBlank()
                && !gmailClientSecret.isBlank() && !gmailRefreshToken.isBlank();
    }

    private void sendWithGmailApi(String recipientEmail, String recipientName, String subject, String text,
                                  String html, List<MailAttachment> attachments) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", gmailClientId);
        form.add("client_secret", gmailClientSecret);
        form.add("refresh_token", gmailRefreshToken);
        form.add("grant_type", "refresh_token");
        Map<?, ?> tokenResponse = googleOAuthClient.post()
                .uri("/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(Map.class);
        if (tokenResponse == null || tokenResponse.get("access_token") == null) {
            throw new IllegalStateException("Google OAuth did not return an access token");
        }

        try {
            MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
            var helper = new MimeMessageHelper(message, !attachments.isEmpty(), StandardCharsets.UTF_8.name());
            helper.setFrom(senderEmail, "SafeHer");
            helper.setTo(new InternetAddress(recipientEmail, recipientName, StandardCharsets.UTF_8.name()));
            helper.setSubject(subject);
            if (html == null || html.isBlank()) helper.setText(text);
            else helper.setText(text, html);
            addAttachments(helper, attachments);
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            message.writeTo(output);
            String raw = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(output.toByteArray());

            gmailClient.post()
                    .uri("/users/me/messages/send")
                    .header("Authorization", "Bearer " + tokenResponse.get("access_token"))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("raw", raw))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception exception) {
            if (exception instanceof RuntimeException runtimeException) {
                throw runtimeException;
            }
            throw new IllegalStateException("Could not create the Gmail message", exception);
        }
    }

    private void sendWithBrevo(String recipientEmail, String recipientName, String subject, String text,
                               String html, List<MailAttachment> attachments) {
        Map<String, Object> payload = new java.util.LinkedHashMap<>();
        payload.put("sender", Map.of("name", "SafeHer", "email", senderEmail));
        payload.put("to", List.of(Map.of("email", recipientEmail, "name", recipientName)));
        payload.put("subject", subject);
        payload.put("textContent", text);
        if (html != null && !html.isBlank()) payload.put("htmlContent", html);
        if (attachments != null && !attachments.isEmpty()) {
            payload.put("attachment", attachments.stream().map(attachment -> Map.of(
                    "name", attachment.filename(),
                    "content", Base64.getEncoder().encodeToString(attachment.content())
            )).toList());
        }

        brevoClient.post()
                .uri("/smtp/email")
                .header("api-key", brevoApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
    }

    private void addAttachments(MimeMessageHelper helper, List<MailAttachment> attachments) throws Exception {
        if (attachments == null) return;
        for (MailAttachment attachment : attachments) {
            helper.addAttachment(attachment.filename(), new ByteArrayResource(attachment.content()),
                    attachment.contentType());
        }
    }
}
