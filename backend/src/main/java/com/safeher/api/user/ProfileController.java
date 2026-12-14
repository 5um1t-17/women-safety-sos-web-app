package com.safeher.api.user;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;

@RestController
@RequestMapping("/api/user/profile")
public class ProfileController {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public ProfileController(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    public record UpdateProfileRequest(@NotBlank @Size(max = 160) String fullName,
                                       @NotBlank @Email @Size(max = 320) String email,
                                       @NotBlank @Size(max = 40) String phone,
                                       @NotBlank String currentPassword,
                                       String newPassword) {}

    @GetMapping
    public ResponseEntity<?> get(@RequestParam Long id) {
        return users.findById(id)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(Map.of("user", UserResponse.from(user))))
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found", "code", "USER_NOT_FOUND")));
    }

    @PatchMapping
    @Transactional
    public ResponseEntity<?> update(@RequestParam Long id, @Valid @RequestBody UpdateProfileRequest request) {
        var user = users.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("error", "User not found", "code", "USER_NOT_FOUND"));
        }
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Current password is incorrect", "code", "INVALID_CURRENT_PASSWORD"));
        }

        String email = request.email().trim().toLowerCase();
        var existing = users.findByEmailIgnoreCase(email).orElse(null);
        if (existing != null && !existing.getId().equals(user.getId())) {
            return ResponseEntity.status(409).body(Map.of("error", "That email is already in use", "code", "EMAIL_EXISTS"));
        }

        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.newPassword().length() < 8) {
                return ResponseEntity.badRequest().body(Map.of("error", "New password must be at least 8 characters", "code", "PASSWORD_TOO_SHORT"));
            }
            user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        }
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone().trim());
        users.save(user);
        return ResponseEntity.ok(Map.of("message", "Profile updated successfully", "user", UserResponse.from(user)));
    }
}
