package com.smartlearn.controller;

import com.smartlearn.model.User;
import com.smartlearn.repository.UserRepository;
import com.smartlearn.service.TutorService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/tutor")
@RequiredArgsConstructor
@Slf4j
public class TutorController {

    private final TutorService tutorService;
    private final UserRepository userRepository;

    @PostMapping("/ask")
    public ResponseEntity<?> askTutor(@RequestBody TutorRequest request) {
        // Optional lessonId for Global Tutor mode
        if (request.getLessonId() == null && !"TEACHING".equalsIgnoreCase(request.getMode())) {
            // If implicit global mode is intended, we might need to handle it or default to
            // a behavior.
            // For now, if the user strictly wants /tutor to be global, we allow null
            // lessonId?
            // The prompt said: "Route: /tutor ... Acts as an open-domain AI teacher."
            // So we should NOT block null lessonId if we want to support this.
        }

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("🤖 Tutor request from user: {}, lessonId: {}, mode: {}", username, request.getLessonId(),
                request.getMode());
        log.debug("❓ Question: {}", request.getQuestion());

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        TutorService.TutorMode mode = "TEACHING".equalsIgnoreCase(request.getMode())
                ? TutorService.TutorMode.TEACHING
                : TutorService.TutorMode.DOUBT;

        String response = tutorService.askTutor(user, request.getLessonId(), request.getQuestion(), mode);
        return ResponseEntity.ok(response);
    }

    @Data
    public static class TutorRequest {
        private String question;
        private Long lessonId;
        private String mode; // TEACHING or DOUBT
    }
}
