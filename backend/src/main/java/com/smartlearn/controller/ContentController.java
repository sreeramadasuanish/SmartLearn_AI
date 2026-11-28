package com.smartlearn.controller;

import com.smartlearn.model.Lesson;
import com.smartlearn.service.ContentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/content")
@RequiredArgsConstructor
@Slf4j
public class ContentController {

    private final ContentService contentService;

    @GetMapping("/lessons/{id}")
    public ResponseEntity<com.smartlearn.dto.LessonDTO> getLesson(@PathVariable Long id) {
        log.info("📖 Fetching lesson content for ID: {}", id);
        return ResponseEntity.ok(contentService.getLessonById(id));
    }
}
