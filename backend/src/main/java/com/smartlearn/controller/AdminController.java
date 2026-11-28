package com.smartlearn.controller;

import com.smartlearn.model.Course;
import com.smartlearn.model.Lesson;
import com.smartlearn.model.Module;
import com.smartlearn.service.ContentService;
import com.smartlearn.service.ExtractionService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Slf4j
public class AdminController {

    private final ContentService contentService;
    private final ExtractionService extractionService;

    @PostMapping(value = "/lessons/upload", consumes = "multipart/form-data")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<java.util.Map<String, String>> uploadLessonContent(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "moduleId", required = false) Long moduleId) {
        try {
            String content = extractionService.extractText(file);
            return ResponseEntity.ok(java.util.Map.of("content", content));
        } catch (java.io.IOException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Extraction failed: " + e.getMessage()));
        }
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Course>> getAllCourses() {
        return ResponseEntity.ok(contentService.getAllCourses());
    }

    @PostMapping("/courses")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Course> createCourse(@RequestBody CreateCourseRequest request) {
        log.info("🚀 API Call: Create Course - title={}", request.getTitle());
        return ResponseEntity
                .ok(contentService.createCourse(request.getTitle(), request.getDescription(), request.getCategory()));
    }

    @PostMapping("/courses/{courseId}/modules")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Module> addModule(@PathVariable Long courseId, @RequestBody AddModuleRequest request) {
        log.info("🚀 API Call: Add Module to courseId={} - title={}", courseId, request.getTitle());
        return ResponseEntity.ok(contentService.addModule(courseId, request.getTitle(), request.getDescription()));
    }

    @PostMapping("/modules/{moduleId}/lessons")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Lesson> addLesson(@PathVariable Long moduleId, @RequestBody AddLessonRequest request) {
        log.info("🚀 API Call: Add Lesson to moduleId={} - title={}", moduleId, request.getTitle());
        return ResponseEntity.ok(contentService.addLesson(moduleId, request.getTitle(), request.getContent()));
    }

    @PutMapping("/lessons/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Lesson> updateLesson(@PathVariable Long id, @RequestBody AddLessonRequest request) {
        log.info("🚀 API Call: Update Lesson id={} - title={}", id, request.getTitle());
        return ResponseEntity.ok(contentService.updateLesson(id, request.getTitle(), request.getContent()));
    }

    @PutMapping("/courses/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Course> updateCourse(@PathVariable Long id, @RequestBody CreateCourseRequest request) {
        log.info("🚀 API Call: Update Course id={} - title={}", id, request.getTitle());
        return ResponseEntity.ok(
                contentService.updateCourse(id, request.getTitle(), request.getDescription(), request.getCategory()));
    }

    @PutMapping("/modules/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Module> updateModule(@PathVariable Long id, @RequestBody AddModuleRequest request) {
        log.info("🚀 API Call: Update Module id={} - title={}", id, request.getTitle());
        return ResponseEntity.ok(contentService.updateModule(id, request.getTitle(), request.getDescription()));
    }

    @DeleteMapping("/courses/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        log.warn("🚨 Controller: Request to delete Course ID: {}", id);
        contentService.deleteCourse(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/modules/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteModule(@PathVariable Long id) {
        log.warn("🚨 Controller: Request to delete Module ID: {}", id);
        contentService.deleteModule(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/lessons/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteLesson(@PathVariable Long id) {
        log.info("🚀 API Call: Delete Lesson id={}", id);
        contentService.deleteLesson(id);
        return ResponseEntity.ok().build();
    }

    @Data
    public static class CreateCourseRequest {
        private String title;
        private String description;
        private String category;
    }

    @Data
    public static class AddModuleRequest {
        private String title;
        private String description;
    }

    @Data
    public static class AddLessonRequest {
        private String title;
        private String content;
    }
}
