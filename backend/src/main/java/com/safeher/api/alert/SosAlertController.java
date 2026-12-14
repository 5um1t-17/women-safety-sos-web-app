package com.safeher.api.alert;

import com.safeher.api.contact.EmergencyContactRepository;
import com.safeher.api.contact.EmergencyContact;
import com.safeher.api.user.User;
import com.safeher.api.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sos")
public class SosAlertController {
    private final SosAlertRepository alerts;
    private final UserRepository users;
    private final EmergencyContactRepository contacts;
    private final SosEmailNotificationService emailNotifications;

    public SosAlertController(SosAlertRepository alerts, UserRepository users, EmergencyContactRepository contacts,
                              SosEmailNotificationService emailNotifications) {
        this.alerts = alerts;
        this.users = users;
        this.contacts = contacts;
        this.emailNotifications = emailNotifications;
    }

    public record CreateAlertRequest(@NotNull Long userId, @NotNull Double latitude,
                                     @NotNull Double longitude, String alertMessage) {}

    @PostMapping("/alert")
    public ResponseEntity<?> create(@Valid @RequestPart("alert") CreateAlertRequest request,
                                    @RequestPart(value = "images", required = false) List<MultipartFile> images) {
        List<MultipartFile> capturedImages = images == null ? List.of() : images;
        if (capturedImages.size() > 10) {
            return ResponseEntity.badRequest().body(Map.of("error", "An SOS alert can include at most 10 photos"));
        }
        long totalImageBytes = 0;
        for (MultipartFile image : capturedImages) {
            String contentType = image.getContentType();
            totalImageBytes += image.getSize();
            if (image.isEmpty() || image.getSize() > 2 * 1024 * 1024L || contentType == null
                    || !List.of("image/jpeg", "image/png", "image/webp").contains(contentType)) {
                return ResponseEntity.badRequest().body(Map.of("error", "SOS photos must be JPEG, PNG, or WebP files up to 2 MB each"));
            }
        }
        if (totalImageBytes > 12 * 1024 * 1024L) {
            return ResponseEntity.badRequest().body(Map.of("error", "Combined SOS photo size cannot exceed 12 MB"));
        }
        User user = users.findById(request.userId()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body(Map.of("error", "Valid userId is required"));
        if (request.latitude() < -90 || request.latitude() > 90 || request.longitude() < -180 || request.longitude() > 180) {
            return ResponseEntity.badRequest().body(Map.of("error", "Latitude or longitude is out of range"));
        }
        SosAlert alert = new SosAlert();
        alert.setUser(user);
        alert.setLatitude(request.latitude());
        alert.setLongitude(request.longitude());
        alert.setAlertMessage(request.alertMessage());
        SosAlert saved = alerts.save(alert);
        List<EmergencyContact> emergencyContacts = contacts.findAllByUserIdOrderByIdAsc(user.getId());
        Map<String, Object> emailSummary = emailNotifications.sendAlert(saved, emergencyContacts, capturedImages);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "SOS alert created successfully",
                "alert", AlertResponse.from(saved),
                "smsNotifications", Map.of("totalContacts", emergencyContacts.size(), "sent", 0, "failed", 0, "skipped", emergencyContacts.size(), "configured", false, "results", List.of()),
                "emailNotifications", emailSummary
                , "photoCount", capturedImages.size()
        ));
    }

    @GetMapping("/alerts")
    public ResponseEntity<?> list(@RequestParam Long userId,
                                  @RequestParam(required = false) String status,
                                  @RequestParam(defaultValue = "50") int limit,
                                  @RequestParam(defaultValue = "0") int offset) {
        if (status != null && !List.of("active", "resolved", "cancelled").contains(status)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status", "code", "INVALID_STATUS"));
        }
        int safeLimit = Math.max(1, Math.min(limit, 100));
        int safeOffset = Math.max(0, offset);
        List<SosAlert> result = status == null
                ? alerts.findAllByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(safeOffset / safeLimit, safeLimit))
                : alerts.findAllByUserIdAndStatusOrderByCreatedAtDesc(userId, status, PageRequest.of(safeOffset / safeLimit, safeLimit));
        return ResponseEntity.ok(Map.of("alerts", result.stream().map(AlertResponse::from).toList(), "total", result.size()));
    }

    @PutMapping("/alerts/resolve")
    public ResponseEntity<?> resolve(@RequestParam Long id) {
        SosAlert alert = alerts.findById(id).orElse(null);
        if (alert == null) return ResponseEntity.status(404).body(Map.of("error", "SOS alert not found", "code", "ALERT_NOT_FOUND"));
        alert.setStatus("resolved");
        alert.setResolvedAt(OffsetDateTime.now());
        return ResponseEntity.ok(Map.of("message", "SOS alert resolved successfully", "alert", AlertResponse.from(alerts.save(alert))));
    }
}
