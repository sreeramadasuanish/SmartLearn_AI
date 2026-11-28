package com.smartlearn.controller;

import com.smartlearn.dto.AuthResponse;
import com.smartlearn.dto.AuthenticationRequest;
import com.smartlearn.dto.RegisterRequest;
import com.smartlearn.service.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthenticationService service;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @RequestBody RegisterRequest request) {
        log.info("👤 Registration request for user: {}", request.getUsername());
        return ResponseEntity.ok(service.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticate(
            @RequestBody AuthenticationRequest request) {
        log.info("🔑 Login attempt for user: {}", request.getUsername());
        return ResponseEntity.ok(service.authenticate(request));
    }
}
