package com.smartlearn.controller;

import com.smartlearn.dto.RecommendationDTO;
import com.smartlearn.dto.SkillProgressDTO;
import com.smartlearn.model.User;
import com.smartlearn.repository.UserRepository;
import com.smartlearn.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/recommendations")
@RequiredArgsConstructor
@Slf4j
public class RecommendationController {

    private final RecommendationService recommendationService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<RecommendationDTO>> getRecommendations() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("📊 Fetching recommendations for user: {}", username);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<RecommendationDTO> recommendations = recommendationService.getRecommendations(user);
        log.info("✅ Found {} recommendations for user: {}", recommendations.size(), username);

        return ResponseEntity.ok(recommendations);
    }

    @GetMapping("/all")
    public ResponseEntity<List<SkillProgressDTO>> getAllSkillsProgress() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("📊 Fetching all skills progress for user: {}", username);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(recommendationService.getAllSkillsProgress(user));
    }
}
