package com.smartlearn.controller;

import com.smartlearn.model.User;
import com.smartlearn.repository.UserRepository;
import com.smartlearn.service.QuizService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/quiz")
@RequiredArgsConstructor
@Slf4j
public class QuizController {

    private final QuizService quizService;
    private final UserRepository userRepository;

    @GetMapping("/generate")
    public ResponseEntity<String> generateQuiz(@RequestParam Long lessonId) {
        log.info("🧩 Request to generate quiz for lessonId: {}", lessonId);
        return ResponseEntity.ok(quizService.generateQuiz(lessonId));
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(@RequestBody SubmitQuizRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("📝 Quiz submission by user: {}, lessonId: {}, score: {}", username, request.getLessonId(),
                request.getScore());

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(quizService.saveAttempt(user, request.getLessonId(), request.getScore()));
    }

    @GetMapping("/history")
    public ResponseEntity<java.util.List<com.smartlearn.model.QuizAttempt>> getQuizHistory() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("📜 Fetching quiz history for user: {}", username);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(quizService.getUserAttempts(user));
    }

    @Data
    public static class SubmitQuizRequest {
        private Long lessonId;
        private int score;
    }
}
