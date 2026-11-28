package com.smartlearn.controller;

import com.smartlearn.model.Role;
import com.smartlearn.model.User;
import com.smartlearn.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@RestController
@RequestMapping("/admin/users")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        log.info("🔍 ADMIN: Fetching all users");
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest request) {
        log.info("👤 ADMIN: Creating new user: {}", request.getUsername());

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "Username already exists"));
        }

        // Simple email check (UserRepository doesn't have findByEmail, so we use
        // findAll for now or just skip strict check if not critical)
        // Given constraints, I won't modify UserRepository yet to avoid "modifying
        // existing logic" if possible,
        // but finding by email is common. Let's stick to username for now or do a quick
        // list check.
        boolean emailExists = userRepository.findAll().stream()
                .anyMatch(u -> request.getEmail().equalsIgnoreCase(u.getEmail()));
        if (emailExists) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "Email already exists"));
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();

        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody UpdateRoleRequest request) {
        log.info("🔄 ADMIN: Updating role for user ID: {} to {}", id, request.getRole());

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setRole(request.getRole());
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        log.warn("🚨 ADMIN: Deleting user ID: {}", id);

        // Safety Guard: Prevent self-deletion
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User) {
            User currentUser = (User) auth.getPrincipal();
            if (currentUser.getId().equals(id)) {
                return ResponseEntity.badRequest()
                        .body(java.util.Map.of("message", "Admins cannot delete their own account"));
            }
        }

        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @Data
    public static class CreateUserRequest {
        private String username;
        private String email;
        private String password;
        private Role role;
    }

    @Data
    public static class UpdateRoleRequest {
        private Role role;
    }
}
