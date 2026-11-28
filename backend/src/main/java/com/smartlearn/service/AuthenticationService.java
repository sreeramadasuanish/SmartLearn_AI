package com.smartlearn.service;

import com.smartlearn.dto.AuthResponse;
import com.smartlearn.dto.AuthenticationRequest;
import com.smartlearn.dto.RegisterRequest;
import com.smartlearn.model.Role;
import com.smartlearn.model.User;
import com.smartlearn.repository.UserRepository;
import com.smartlearn.security.JwtProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

        private final UserRepository repository;
        private final PasswordEncoder passwordEncoder;
        private final JwtProvider jwtProvider;
        private final AuthenticationManager authenticationManager;

        public AuthResponse register(RegisterRequest request) {
                var user = User.builder()
                                .username(request.getUsername())
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .role(request.getRole() != null ? request.getRole() : Role.STUDENT)
                                .build();
                repository.save(user);
                var jwtToken = jwtProvider.generateToken(user);
                return AuthResponse.builder()
                                .token(jwtToken)
                                .id(user.getId())
                                .username(user.getUsername())
                                .role(user.getRole().name())
                                .build();
        }

        public AuthResponse authenticate(AuthenticationRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getUsername(),
                                                request.getPassword()));
                var user = repository.findByUsername(request.getUsername())
                                .orElseThrow();
                var jwtToken = jwtProvider.generateToken(user);
                return AuthResponse.builder()
                                .token(jwtToken)
                                .id(user.getId())
                                .username(user.getUsername())
                                .role(user.getRole().name())
                                .build();
        }
}
