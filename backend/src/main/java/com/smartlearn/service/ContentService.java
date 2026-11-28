package com.smartlearn.service;

import com.smartlearn.model.Course;
import com.smartlearn.model.Lesson;
import com.smartlearn.repository.CourseRepository;
import com.smartlearn.repository.LessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContentService {

        private final CourseRepository courseRepository;
        private final com.smartlearn.repository.ModuleRepository moduleRepository;
        private final LessonRepository lessonRepository;
        private final VectorStore vectorStore;
        private final com.smartlearn.repository.UserRepository userRepository; // Direct Injection

        @org.springframework.cache.annotation.Cacheable(value = "courses", key = "#root.methodName")
        public List<Course> getAllCourses() {
                // Strict visibility rule:
                // 1. Admin: Sees EVERYTHING.
                // 2. Teacher: Sees Seeded (createdBy=null) + Own (createdBy=userId).
                // 3. Student: Sees EVERYTHING (Frontend filters by goal).

                org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                                .getContext().getAuthentication();
                String currentUsername = auth.getName();
                boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
                boolean isTeacher = auth.getAuthorities().stream()
                                .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER"));

                if (isAdmin || isTeacher) {
                        return courseRepository.findAll();
                }

                // Student
                return courseRepository.findAll();
        }

        private boolean isCreator(Course course, String username) {
                Long userId = getCurrentUserId(username);
                return userId != null && course.getCreatedBy() != null && course.getCreatedBy().equals(userId);
        }

        public com.smartlearn.dto.LessonDTO getLessonById(Long id) {
                Lesson lesson = lessonRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Lesson not found"));

                return com.smartlearn.dto.LessonDTO.builder()
                                .id(lesson.getId())
                                .title(lesson.getTitle())
                                .content(lesson.getContent())
                                .moduleId(lesson.getModule().getId())
                                .moduleTitle(lesson.getModule().getTitle())
                                .courseId(lesson.getModule().getCourse().getId())
                                .courseTitle(lesson.getModule().getCourse().getTitle())
                                .build();
        }

        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public Course createCourse(String title, String description, String category) {
                log.info("📝 Creating course: title={}, category={}", title, category);
                org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                                .getContext().getAuthentication();
                Long userId = getCurrentUserId(auth.getName());

                // Admin created courses should be null createdBy (Global/Seeded)?
                // Specs said: "Admin-created courses: visible to all teachers".
                // Let's keep Admin created as NULL (Global) or check role.
                boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
                if (isAdmin) {
                        userId = null;
                }

                Course course = Course.builder()
                                .title(title)
                                .description(description)
                                .category(category)
                                .createdBy(userId) // Set ownership
                                .build();
                Course savedCourse = courseRepository.save(course);
                log.info("✅ Course created successfully, courseId={}", savedCourse.getId());
                return savedCourse;
        }

        private Long getCurrentUserId(String username) {
                return userRepository.findByUsername(username)
                                .map(com.smartlearn.model.User::getId)
                                .orElse(null);
        }

        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public com.smartlearn.model.Module addModule(Long courseId, String title, String description) {
                log.info("📝 Adding module to courseId {}: title={}", courseId, title);
                Course course = courseRepository.findById(courseId)
                                .orElseThrow(() -> new RuntimeException("Course not found"));
                com.smartlearn.model.Module module = com.smartlearn.model.Module.builder()
                                .title(title)
                                .description(description)
                                .course(course)
                                .build();
                com.smartlearn.model.Module savedModule = moduleRepository.save(module);
                log.info("✅ Module added successfully, moduleId={}", savedModule.getId());
                return savedModule;
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public Lesson addLesson(Long moduleId, String title, String content) {
                com.smartlearn.model.Module module = moduleRepository.findById(moduleId)
                                .orElseThrow(() -> new RuntimeException("Module not found"));

                Lesson lesson = Lesson.builder()
                                .title(title)
                                .content(content)
                                .module(module)
                                .build();

                Lesson savedLesson = lessonRepository.save(lesson);

                // Generate and Store Embedding for RAG
                log.info("🤖 Generating embedding for lesson: {}", title);
                Document document = new Document(content, Map.of(
                                "course", module.getCourse().getTitle(),
                                "module", module.getTitle(),
                                "lesson", title,
                                "courseId", module.getCourse().getId(),
                                "moduleId", module.getId(),
                                "lessonId", savedLesson.getId()));

                vectorStore.add(List.of(document));
                log.info("✅ Embedding stored successfully.");

                return savedLesson;
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public Lesson updateLesson(Long id, String title, String content) {
                log.info("📝 Updating lesson id={}: title={}", id, title);
                Lesson lesson = lessonRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Lesson not found"));

                lesson.setTitle(title);
                lesson.setContent(content);

                Lesson updatedLesson = lessonRepository.save(lesson);

                // Update embedding for RAG
                log.info("🤖 Updating embedding for lesson: {}", title);
                Document document = new Document(content, Map.of(
                                "course", lesson.getModule().getCourse().getTitle(),
                                "module", lesson.getModule().getTitle(),
                                "lesson", title,
                                "courseId", lesson.getModule().getCourse().getId(),
                                "moduleId", lesson.getModule().getId(),
                                "lessonId", updatedLesson.getId()));

                vectorStore.add(List.of(document));
                log.info("✅ Embedding and Lesson updated successfully, lessonId={}", updatedLesson.getId());

                return updatedLesson;
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public Course updateCourse(Long id, String title, String description, String category) {
                log.info("📝 Updating course id={}: title={}", id, title);
                Course course = courseRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Course not found"));
                course.setTitle(title);
                course.setDescription(description);
                if (category != null && !category.isEmpty()) {
                        course.setCategory(category);
                }
                Course updatedCourse = courseRepository.save(course);
                log.info("✅ Course updated successfully, courseId={}", updatedCourse.getId());
                return updatedCourse;
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public com.smartlearn.model.Module updateModule(Long id, String title, String description) {
                log.info("📝 Updating module id={}: title={}", id, title);
                com.smartlearn.model.Module module = moduleRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Module not found"));
                module.setTitle(title);
                module.setDescription(description);
                com.smartlearn.model.Module updatedModule = moduleRepository.save(module);
                log.info("✅ Module updated successfully, moduleId={}", updatedModule.getId());
                return updatedModule;
        }

        private final com.smartlearn.repository.QuizAttemptRepository quizAttemptRepository;
        private final com.smartlearn.repository.ChatMessageRepository chatMessageRepository;

        @PersistenceContext
        private EntityManager entityManager;

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public void deleteCourse(Long id) {
                log.warn("🚨 Service: Deleting Course {} via JPQL", id);

                // 1. Get all module IDs
                List<Long> moduleIds = entityManager.createQuery(
                                "SELECT m.id FROM Module m WHERE m.course.id = :cid", Long.class)
                                .setParameter("cid", id)
                                .getResultList();

                // 2. Delete each module (and its lessons)
                for (Long mid : moduleIds) {
                        deleteModule(mid);
                }

                // 3. Delete the course itself
                int deleted = entityManager.createQuery("DELETE FROM Course c WHERE c.id = :id")
                                .setParameter("id", id)
                                .executeUpdate();

                entityManager.flush();
                entityManager.clear(); // Clear context to avoid stale entities
                log.info("✅ Service: Course deleted successfully, courseId={}. Rows affected: {}", id, deleted);
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public void deleteModule(Long id) {
                log.warn("🚨 Service: Deleting Module {} via JPQL", id);

                // 1. Get all lesson IDs
                List<Long> lessonIds = entityManager.createQuery(
                                "SELECT l.id FROM Lesson l WHERE l.module.id = :mid", Long.class)
                                .setParameter("mid", id)
                                .getResultList();

                // 2. Clean up dependencies for each lesson
                for (Long lid : lessonIds) {
                        quizAttemptRepository.deleteByLessonId(lid);
                        chatMessageRepository.deleteByLessonId(lid);
                }

                // 3. Bulk delete lessons
                int lessonsDeleted = entityManager.createQuery("DELETE FROM Lesson l WHERE l.module.id = :mid")
                                .setParameter("mid", id)
                                .executeUpdate();
                log.info("   - Deleted {} lessons", lessonsDeleted);

                // 4. Delete the module
                int modulesDeleted = entityManager.createQuery("DELETE FROM Module m WHERE m.id = :id")
                                .setParameter("id", id)
                                .executeUpdate();

                entityManager.flush();
                entityManager.clear();
                log.info("✅ Service: Module deleted successfully, moduleId={}. Rows affected: {}", id, modulesDeleted);
        }

        @Transactional
        @org.springframework.cache.annotation.CacheEvict(value = "courses", allEntries = true)
        public void deleteLesson(Long id) {
                log.warn("🚨 Service: Deleting Lesson {} via JPQL", id);

                // 1. Delete dependencies
                quizAttemptRepository.deleteByLessonId(id);
                chatMessageRepository.deleteByLessonId(id);

                // 2. Delete lesson
                int deleted = entityManager.createQuery("DELETE FROM Lesson l WHERE l.id = :id")
                                .setParameter("id", id)
                                .executeUpdate();

                entityManager.flush();
                entityManager.clear();
                log.info("✅ Service: Lesson deleted successfully, lessonId={}. Rows affected: {}", id, deleted);
        }
}
