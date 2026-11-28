package com.smartlearn.config;

import com.smartlearn.model.*;
import com.smartlearn.model.Module;
import com.smartlearn.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import lombok.extern.slf4j.Slf4j;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataLoader {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final CourseRepository courseRepository;
        private final ModuleRepository moduleRepository;
        private final LessonRepository lessonRepository;
        private final VectorStore vectorStore;

        @org.springframework.beans.factory.annotation.Value("${seed.admin.password}")
        private String adminPassword;

        @org.springframework.beans.factory.annotation.Value("${seed.student.password}")
        private String studentPassword;

        @org.springframework.beans.factory.annotation.Value("${seed.teacher.password}")
        private String teacherPassword;

        @Bean
        public CommandLineRunner initData() {
                return args -> {
                        try {
                                // Roles/Users seeding
                                seedUsers();

                                // Content Seeding (Idempotent & Migrational)
                                seedProductionContent();
                                seedSchoolContent();
                                seedEngineeringContent();

                        } catch (Exception e) {
                                log.error("❌ Error seeding data: {}", e.getMessage(), e);
                        }
                };
        }

        private void seedUsers() {
                User admin = userRepository.findByUsername("admin").orElse(
                                User.builder()
                                                .username("admin")
                                                .email("admin@smartlearn.ai")
                                                .role(Role.ADMIN)
                                                .build());
                admin.setPassword(passwordEncoder.encode(adminPassword));
                userRepository.save(admin);
                log.info("✅ Admin Account Seeded/Updated");

                User student = userRepository.findByUsername("student").orElse(
                                User.builder()
                                                .username("student")
                                                .email("student@smartlearn.ai")
                                                .role(Role.STUDENT)
                                                .build());
                student.setPassword(passwordEncoder.encode(studentPassword));
                userRepository.save(student);
                log.info("✅ Student Account Seeded/Updated");

                User teacher = userRepository.findByUsername("teacher").orElse(
                                User.builder()
                                                .username("teacher")
                                                .email("teacher@smartlearn.ai")
                                                .role(Role.TEACHER)
                                                .build());
                teacher.setPassword(passwordEncoder.encode(teacherPassword));
                userRepository.save(teacher);
                log.info("✅ Teacher Account Seeded/Updated");
        }

        private void seedProductionContent() {
                log.info("🌱 Seeding Production Course: Java Backend...");

                // 1. Course
                Course javaCourse = createCourseIfNotExists("Java Backend Development",
                                "A comprehensive guide to building production-grade backend systems using Java and Spring Boot.",
                                "PROFESSIONAL");

                // 2. Modules & Lessons
                Module coreJava = createModuleIfNotExists(javaCourse, "Core Java Mastery",
                                "Deep dive into OOP and advanced Java features.");

                createLessonIfNotExists(coreJava, "Object-Oriented Programming (OOP) Basics", """
                                OOP is a programming paradigm based on the concept of 'objects'.
                                The four pillars are:
                                1. Encapsulation: Wrapping data and methods into a single unit.
                                2. Inheritance: Mechanism where one class acquires property of another.
                                3. Polymorphism: Ability of a variable, function or object to take on multiple forms.
                                4. Abstraction: Hiding implementation details and showing only functionality.
                                """);

                Module springBoot = createModuleIfNotExists(javaCourse, "Spring Boot Framework",
                                "Building REST APIs and understanding Dependency Injection.");

                createLessonIfNotExists(springBoot, "Understanding Dependency Injection",
                                """
                                                Dependency Injection (DI) is a design pattern where objects do not create their dependencies.
                                                Instead, dependencies are 'injected' by an external entity (the Spring IoC Container).
                                                In Spring, we use @Autowired or Constructor Injection to achieve this.
                                                Benefits include looser coupling and better testability.
                                                """);

                log.info("✅ Production Course 'Java Backend Development' checked/seeded.");
        }

        private void seedSchoolContent() {
                log.info("🌱 Seeding School Curriculum...");

                // Class 1
                Course c1 = createCourseIfNotExists("Class 1 – Foundations", "Basic concepts for early learners.",
                                "SCHOOL");
                Module c1m1 = createModuleIfNotExists(c1, "English Basics", "Learning alphabets and words.");
                createLessonIfNotExists(c1m1, "The Alphabet",
                                "The English alphabet has 26 letters, from A to Z. Vowels are A, E, I, O, U.");
                createLessonIfNotExists(c1m1, "Simple Words",
                                "Cat, Dog, Sun, Moon. These are simple nouns we see every day.");

                // Class 5
                Course c5 = createCourseIfNotExists("Class 5 – Science & Math",
                                "Intermediate concepts for growing minds.", "SCHOOL");
                Module c5m1 = createModuleIfNotExists(c5, "Mathematics Basics", "Numbers and shapes.");
                createLessonIfNotExists(c5m1, "Fractions & Decimals",
                                "A fraction represents a part of a whole (e.g., 1/2). Decimals are another way to write fractions (e.g., 0.5).");
                createLessonIfNotExists(c5m1, "Basic Geometry",
                                "A square has 4 equal sides. A triangle has 3 sides. A circle is round.");

                Module c5m2 = createModuleIfNotExists(c5, "Environmental Science", "Understanding our world.");
                createLessonIfNotExists(c5m2, "Plants & Animals",
                                "Plants need sunlight and water to grow (Photosynthesis). Animals need food and oxygen.");
                createLessonIfNotExists(c5m2, "Water & Air",
                                "Water is essential for life. Air contains Oxygen which we breathe.");

                // Class 10
                Course c10 = createCourseIfNotExists("Class 10 – Board Prep", "Critical topics for board exams.",
                                "SCHOOL");
                Module c10m1 = createModuleIfNotExists(c10, "Physics: Light", "Reflection and Refraction.");
                createLessonIfNotExists(c10m1, "Reflection of Light",
                                "The angle of incidence is equal to the angle of reflection. Concave and Convex mirrors.");
                createLessonIfNotExists(c10m1, "Refraction of Light",
                                "Bending of light when passing from one medium to another. Snell's Law.");

                log.info("✅ School Curriculum Seeded.");
        }

        private void seedEngineeringContent() {
                log.info("🌱 Seeding Engineering Courses...");

                // Mechanical
                Course mech = createCourseIfNotExists("Mechanical Engineering – Fundamentals",
                                "Introduction to mechanics and thermodynamics.", "ENGINEERING");
                Module mechM1 = createModuleIfNotExists(mech, "Engineering Mechanics", "Forces and Motion.");
                createLessonIfNotExists(mechM1, "Force, Work & Energy",
                                "Force is a push or pull. Work is done when force moves an object. Energy is the capacity to do work.");
                createLessonIfNotExists(mechM1, "Laws of Motion",
                                "Newton's 1st Law: Inertia. 2nd Law: F=ma. 3rd Law: Action & Reaction.");

                Module mechM2 = createModuleIfNotExists(mech, "Thermodynamics", "Heat and energy transfer.");
                createLessonIfNotExists(mechM2, "Heat & Temperature",
                                "Heat is energy in transit. Temperature is the measure of hotness or coldness.");
                createLessonIfNotExists(mechM2, "Laws of Thermodynamics",
                                "0th Law: Thermal Equilibrium. 1st Law: Conservation of Energy. 2nd Law: Entropy increases.");

                // Electrical
                Course elec = createCourseIfNotExists("Electrical Engineering – Core Concepts", "Circuits and Fields.",
                                "ENGINEERING");
                Module elecM1 = createModuleIfNotExists(elec, "Circuit Theory", "Basic circuit elements.");
                createLessonIfNotExists(elecM1, "Ohm's Law",
                                "Voltage (V) = Current (I) * Resistance (R). It is the foundation of circuit analysis.");
                createLessonIfNotExists(elecM1, "Kirchhoff's Laws",
                                "KCL: Sum of currents at a node is zero. KVL: Sum of voltages in a loop is zero.");

                // Computer
                Course comp = createCourseIfNotExists("Computer Engineering – Foundations", "Logic and Hardware.",
                                "ENGINEERING");
                Module compM1 = createModuleIfNotExists(comp, "Digital Logic", "Binary and Gates.");
                createLessonIfNotExists(compM1, "Binary Number System",
                                "Computers use 0s and 1s. Base-2 system. 8 bits make a byte.");
                createLessonIfNotExists(compM1, "Logic Gates",
                                "AND, OR, NOT, XOR, NAND, NOR. These are building blocks of digital circuits.");

                // Computer - DAA
                Course daa = createCourseIfNotExists("Design & Analysis of Algorithms",
                                "Advanced algorithmic problem solving.", "ENGINEERING");
                Module daaM1 = createModuleIfNotExists(daa, "Algorithm Complexity", "Big O Notation and efficiency.");
                createLessonIfNotExists(daaM1, "Big O Notation",
                                "Time and Space complexity analysis. Worst-case, Average-case, Best-case.");
                createLessonIfNotExists(daaM1, "Sorting Algorithms", "Merge Sort (Divide & Conquer), Quick Sort.");

                // Civil
                Course civil = createCourseIfNotExists("Civil Engineering – Basics", "Structures and Materials.",
                                "ENGINEERING");
                Module civilM1 = createModuleIfNotExists(civil, "Building Materials", "Bricks, Cement, Concrete.");
                createLessonIfNotExists(civilM1, "Cement & Concrete",
                                "Cement binds materials. Concrete is a mix of cement, sand, and aggregates.");

                log.info("✅ Engineering Courses Seeded.");
        }

        // --- HELPER METHODS (MIGRATION SAFE) ---

        private Course createCourseIfNotExists(String title, String description, String category) {
                Optional<Course> existing = courseRepository.findByTitle(title);

                if (existing.isPresent()) {
                        Course course = existing.get();
                        // MIGRATION FIX: Update category if null or incorrect
                        if (course.getCategory() == null || !course.getCategory().equals(category)) {
                                log.info("⚠️ MIGRATION: Updating Category for Course '{}': {} -> {}", title,
                                                course.getCategory(), category);
                                course.setCategory(category);
                                return courseRepository.save(course);
                        }
                        return course;
                } else {
                        log.info("✨ Creating Course: {}", title);
                        return courseRepository.save(Course.builder()
                                        .title(title)
                                        .description(description)
                                        .category(category)
                                        .createdBy(null) // Seeded content
                                        .build());
                }
        }

        private Module createModuleIfNotExists(Course course, String title, String description) {
                return moduleRepository.findByCourseAndTitle(course, title).orElseGet(() -> {
                        log.info("   + Creating Module: {}", title);
                        return moduleRepository.save(Module.builder()
                                        .title(title)
                                        .description(description)
                                        .course(course)
                                        .build());
                });
        }

        private void createLessonIfNotExists(Module module, String title, String content) {
                lessonRepository.findByModuleAndTitle(module, title).ifPresentOrElse(
                                lesson -> {
                                        // Start of RAG verification for existing
                                        log.debug("   . Lesson exists: {}", title);
                                        ingestLesson(lesson); // ENSURE vector store is up to date even for existing
                                },
                                () -> {
                                        log.info("   . Creating Lesson: {}", title);
                                        Lesson savedLesson = lessonRepository.save(Lesson.builder()
                                                        .title(title)
                                                        .content(content)
                                                        .module(module)
                                                        .build());

                                        // CRITICAL: Ingest to Vector Store immediately
                                        ingestLesson(savedLesson);
                                });
        }

        private void ingestLesson(Lesson lesson) {
                try {
                        List<Document> documents = List.of(new Document(lesson.getContent(), Map.of(
                                        "courseId", lesson.getModule().getCourse().getId(),
                                        "moduleId", lesson.getModule().getId(),
                                        "lessonId", lesson.getId(),
                                        "courseTitle", lesson.getModule().getCourse().getTitle(),
                                        "lessonTitle", lesson.getTitle())));

                        vectorStore.add(documents);
                        log.trace("🤖 Ingested Lesson '{}'", lesson.getTitle());
                } catch (Exception e) {
                        log.warn("❌ Failed to ingest lesson '{}': {}", lesson.getTitle(), e.getMessage());
                }
        }
}
