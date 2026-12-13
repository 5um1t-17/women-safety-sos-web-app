package com.safeher.api.alert;

import java.time.OffsetDateTime;

public record AlertResponse(Long id, Long userId, double latitude, double longitude,
                            String alertMessage, String status, OffsetDateTime createdAt,
                            OffsetDateTime resolvedAt) {
    public static AlertResponse from(SosAlert alert) {
        return new AlertResponse(alert.getId(), alert.getUser().getId(), alert.getLatitude(), alert.getLongitude(),
                alert.getAlertMessage(), alert.getStatus(), alert.getCreatedAt(), alert.getResolvedAt());
    }
}
