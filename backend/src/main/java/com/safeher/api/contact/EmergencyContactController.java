package com.safeher.api.contact;

import com.safeher.api.user.User;
import com.safeher.api.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/emergency-contacts")
public class EmergencyContactController {
    private final EmergencyContactRepository contacts;
    private final UserRepository users;
    private final EmergencyContactService service;

    public EmergencyContactController(EmergencyContactRepository contacts, UserRepository users,
                                      EmergencyContactService service) {
        this.contacts = contacts; this.users = users; this.service = service;
    }

    public record ContactRequest(@NotNull Long userId, @NotBlank String contactName, @NotBlank String contactPhone,
                                 @NotBlank @Email String email, @NotBlank String relationship) {}

    @GetMapping
    public ResponseEntity<?> list(@RequestParam Long userId) {
        return ResponseEntity.ok(Map.of("contacts", service.list(userId)));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody ContactRequest request) {
        User user = users.findById(request.userId()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body(Map.of("error", "Valid userId is required"));
        EmergencyContact saved = service.create(user, request.contactName(), request.contactPhone(),
                request.email(), request.relationship());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Emergency contact added successfully", "contact", EmergencyContactResponse.from(saved)));
    }

    @PutMapping
    public ResponseEntity<?> update(@RequestParam Long id, @RequestBody Map<String, String> updates) {
        EmergencyContact contact = contacts.findById(id).orElse(null);
        if (contact == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Emergency contact not found"));
        if (updates.containsKey("contactName")) contact.setContactName(updates.get("contactName").trim());
        if (updates.containsKey("contactPhone")) contact.setContactPhone(updates.get("contactPhone").trim());
        if (updates.containsKey("email")) contact.setEmail(updates.get("email").trim().toLowerCase());
        if (updates.containsKey("relationship")) contact.setRelationship(updates.get("relationship").trim());
        EmergencyContact saved = contacts.save(contact);
        return ResponseEntity.ok(Map.of("message", "Emergency contact updated successfully",
                "contact", EmergencyContactResponse.from(saved)));
    }

    @DeleteMapping
    public ResponseEntity<?> delete(@RequestParam Long id) {
        if (!contacts.existsById(id)) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Emergency contact not found"));
        contacts.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Emergency contact deleted successfully"));
    }
}
