package com.safeher.api.user;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/user/profile")
public class ProfileController {
    private final UserRepository users;
    public ProfileController(UserRepository users) { this.users = users; }

    @GetMapping
    public ResponseEntity<?> get(@RequestParam Long id) {
        return users.findById(id)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(Map.of("user", UserResponse.from(user))))
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found", "code", "USER_NOT_FOUND")));
    }
}
