package com.safeher.api.contact;

import java.time.OffsetDateTime;

public record EmergencyContactResponse(Long id, Long userId, String contactName, String contactPhone,
                                       String email, String relationship, OffsetDateTime createdAt) {
    public static EmergencyContactResponse from(EmergencyContact contact) {
        return new EmergencyContactResponse(contact.getId(), contact.getUser().getId(), contact.getContactName(),
                contact.getContactPhone(), contact.getEmail(), contact.getRelationship(), contact.getCreatedAt());
    }
}
