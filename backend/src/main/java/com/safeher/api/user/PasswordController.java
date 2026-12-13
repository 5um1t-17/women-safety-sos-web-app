package com.safeher.api.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class PasswordController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final String appUrl;
    private final String mailFrom;

    public PasswordController(UserRepository users, PasswordEncoder encoder,
                              ObjectProvider<JavaMailSender> mailSender,
                              @Value("${app.frontend-origin}") String appUrl,
                              @Value("${EMAIL_USER:}") String mailFrom) {
        this.users = users; this.encoder = encoder; this.mailSender = mailSender;
        this.appUrl = appUrl; this.mailFrom = mailFrom;
    }

    public record ForgotRequest(@NotBlank @Email String email) {}
    public record ResetRequest(@NotBlank String token, @NotBlank @Size(min = 8) String newPassword) {}

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgot(@Valid @RequestBody ForgotRequest request) {
        users.findByEmailIgnoreCase(request.email().trim()).ifPresent(user -> {
            String token = UUID.randomUUID().toString().replace("-", "");
            user.setResetToken(token);
            user.setResetTokenExpiry(OffsetDateTime.now().plusHours(1));
            users.save(user);
            JavaMailSender sender = mailSender.getIfAvailable();
            if (sender != null && !mailFrom.isBlank()) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(mailFrom);
                message.setTo(user.getEmail());
                message.setSubject("Reset your SafeHer password");
                message.setText("Use this link within one hour to reset your password: "
                        + appUrl + "/reset-password?token=" + token);
                sender.send(message);
            }
        });
        return ResponseEntity.ok(Map.of("message", "If an account with that email exists, a password reset link has been sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> reset(@Valid @RequestBody ResetRequest request) {
        User user = users.findByResetToken(request.token()).orElse(null);
        if (user == null || user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(OffsetDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired reset token", "code", "INVALID_TOKEN"));
        }
        user.setPasswordHash(encoder.encode(request.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        users.save(user);
        return ResponseEntity.ok(Map.of("message", "Password has been reset successfully"));
    }
}
