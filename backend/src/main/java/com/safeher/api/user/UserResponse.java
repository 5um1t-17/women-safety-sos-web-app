package com.safeher.api.user;

import java.time.OffsetDateTime;

public record UserResponse(Long id, String fullName, String email, String phone,
                           OffsetDateTime createdAt, OffsetDateTime updatedAt) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getCreatedAt(), user.getUpdatedAt());
    }
}
