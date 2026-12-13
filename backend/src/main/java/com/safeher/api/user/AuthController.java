package com.safeher.api.user;

import com.safeher.api.contact.EmergencyContactService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final EmergencyContactService contacts;

    public AuthController(UserRepository users, PasswordEncoder passwordEncoder, EmergencyContactService contacts) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.contacts = contacts;
    }

    public record ContactInput(@NotBlank String contactName, @NotBlank String contactPhone,
                               @NotBlank @Email String email, @NotBlank String relationship) {}
    public record SignupRequest(@NotBlank String fullName, @NotBlank @Email String email,
                                @NotBlank String phone, @NotBlank @Size(min = 8) String password,
                                List<@Valid ContactInput> emergencyContacts) {}
    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    @PostMapping("/signup")
    @Transactional
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email already registered", "code", "EMAIL_EXISTS"));
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(request.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        User saved = users.save(user);
        if (request.emergencyContacts() != null) {
            request.emergencyContacts().forEach(contact -> contacts.create(saved, contact.contactName(),
                    contact.contactPhone(), contact.email(), contact.relationship()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "User registered successfully", "user", UserResponse.from(saved)));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email().trim()).orElse(null);
        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid email or password", "code", "INVALID_CREDENTIALS"));
        }
        return ResponseEntity.ok(Map.of("message", "Login successful", "user", UserResponse.from(user)));
    }
}
