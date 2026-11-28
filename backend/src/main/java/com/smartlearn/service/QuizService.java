package com.smartlearn.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartlearn.model.Lesson;
import com.smartlearn.model.QuizAttempt;
import com.smartlearn.model.User;
import com.smartlearn.repository.LessonRepository;
import com.smartlearn.repository.QuizAttemptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.ollama.api.OllamaOptions;
import org.springframework.stereotype.Service;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class QuizService {

        private final ChatClient chatClient;
        private final QuizAttemptRepository quizAttemptRepository;
        private final LessonRepository lessonRepository;
        private final ObjectMapper objectMapper = new ObjectMapper();
        private final Map<Long, List<String>> quizCache = new ConcurrentHashMap<>();
        private final Random random = new Random();

        public QuizService(ChatClient.Builder builder,
                        QuizAttemptRepository quizAttemptRepository,
                        LessonRepository lessonRepository) {
                this.chatClient = builder.build();
                this.quizAttemptRepository = quizAttemptRepository;
                this.lessonRepository = lessonRepository;
        }

        public String generateQuiz(Long lessonId) {
                log.info("🎯 Quiz request for lessonId: {}", lessonId);

                Lesson lesson = lessonRepository.findById(lessonId)
                                .orElseThrow(() -> new RuntimeException("Lesson not found"));

                // Initialize cache entry if not exists
                quizCache.putIfAbsent(lessonId, new java.util.concurrent.CopyOnWriteArrayList<>());
                List<String> cachedQuizzes = quizCache.get(lessonId);

                // 1. If cache is empty, generate ONE variant synchronously
                if (cachedQuizzes.isEmpty()) {
                        log.info("⏳ Cache EMPTY. Generating first quiz variant synchronously...");
                        String firstQuiz = generateSingleVariant(lesson);

                        if (firstQuiz != null) {
                                cachedQuizzes.add(firstQuiz);
                                log.info("✅ First variant generated and cached.");
                        } else {
                                log.warn("⚠️ AI failed to generate first variant. Using fallback.");
                                return generateFallbackQuiz(lesson);
                        }
                }

                // 2. Trigger asynchronous growth if below MAX_VARIANTS (5)
                if (cachedQuizzes.size() < 5) {
                        log.info("🔄 Cache size ({}/5). Triggering background expansion...", cachedQuizzes.size());
                        CompletableFuture.runAsync(() -> {
                                try {
                                        // Wait a bit to not compete with user response
                                        Thread.sleep(1000);
                                        String extraVariant = generateSingleVariant(lesson);
                                        if (extraVariant != null && !cachedQuizzes.contains(extraVariant)) {
                                                cachedQuizzes.add(extraVariant);
                                                log.info("🚀 Background expansion: Added new variant for lesson {}. Total: {}",
                                                                lessonId, cachedQuizzes.size());
                                        }
                                } catch (Exception e) {
                                        log.warn("❌ Background growth failed for lesson {}: {}", lessonId,
                                                        e.getMessage());
                                }
                        });
                }

                // 3. Return a random variant from cache instantly
                log.info("⚡ Returning quiz variant from cache (Size: {})", cachedQuizzes.size());
                return cachedQuizzes.get(random.nextInt(cachedQuizzes.size()));
        }

        private String generateSingleVariant(Lesson lesson) {
                try {
                        return CompletableFuture
                                        .supplyAsync(() -> generateQuizWithLLM(lesson))
                                        .get(30, TimeUnit.SECONDS); // 30s Timeout
                } catch (Exception e) {
                        log.warn("⚠️ AI generation timed out or failed: {}", e.getMessage());
                        return null;
                }
        }

        private String generateQuizWithLLM(Lesson lesson) {
                try {
                        String prompt = String.format(
                                        """
                                                        You are a quiz generator for the SmartLearn platform.
                                                        Generate exactly 5 multiple-choice questions that test UNDERSTANDING and APPLICATION.

                                                        Question Guidelines:
                                                        - Focus on "Why" and "How" questions, not just "What is"
                                                        - Test practical application of concepts
                                                        - Include scenario-based questions
                                                        - Avoid pure definition questions
                                                        - Each question should require critical thinking

                                                        Each question must have exactly 4 options and 1 correct answer (index 0-3).

                                                        CRITICAL: Return ONLY valid JSON array. No markdown. No explanation. No prose. No code blocks.
                                                        Do NOT wrap in ```json or any other formatting.

                                                        Required JSON format:
                                                        [
                                                          {
                                                            "question": "What is the main concept?",
                                                            "options": ["Option A", "Option B", "Option C", "Option D"],
                                                            "correctAnswer": 0
                                                          }
                                                        ]

                                                        LESSON CONTENT:
                                                        %s
                                                        """,
                                        lesson.getContent());

                        log.debug("📤 Sending quiz generation request to LLM...");

                        // Set temperature to 0.7 for more variety
                        OllamaOptions options = OllamaOptions.create()
                                        .withTemperature(0.7);

                        String llmResponse = chatClient.prompt()
                                        .user(prompt)
                                        .options(options)
                                        .call()
                                        .content();

                        log.debug("📥 RAW QUIZ LLM RESPONSE: {}", llmResponse);

                        // Validate and parse response
                        if (llmResponse == null || llmResponse.trim().isEmpty()) {
                                log.error("❌ LLM returned null or empty response");
                                return null;
                        }

                        // Clean up response (remove markdown code blocks if present)
                        String cleanedResponse = llmResponse.trim();
                        if (cleanedResponse.startsWith("```")) {
                                cleanedResponse = cleanedResponse.replaceAll("```json\\n?", "")
                                                .replaceAll("```\\n?", "")
                                                .trim();
                        }

                        // Validate JSON structure
                        List<Map<String, Object>> questions = objectMapper.readValue(
                                        cleanedResponse,
                                        new TypeReference<List<Map<String, Object>>>() {
                                        });

                        if (questions == null || questions.isEmpty()) {
                                log.error("❌ Parsed questions list is empty");
                                return null;
                        }

                        // Validate each question has required fields
                        for (Map<String, Object> q : questions) {
                                if (!q.containsKey("question") || !q.containsKey("options")
                                                || !q.containsKey("correctAnswer")) {
                                        log.error("❌ Question missing required fields: {}", q);
                                        return null;
                                }
                        }

                        log.info("✅ Successfully parsed {} questions from LLM", questions.size());
                        return cleanedResponse;

                } catch (Exception e) {
                        log.error("❌ Exception during LLM quiz generation. Lesson ID: {}, Title: {}",
                                        lesson.getId(), lesson.getTitle(), e);
                        return null;
                }
        }

        private String generateFallbackQuiz(Lesson lesson) {
                log.info("🛡️ Generating fallback quiz for lesson: {}", lesson.getTitle());

                String category = "GENERAL";
                if (lesson.getModule() != null && lesson.getModule().getCourse() != null) {
                        category = lesson.getModule().getCourse().getCategory();
                }

                if ("SCHOOL".equalsIgnoreCase(category)) {
                        return generateSchoolFallbackQuiz(lesson);
                } else if ("ENGINEERING".equalsIgnoreCase(category)) {
                        return generateEngineeringFallbackQuiz(lesson);
                } else if ("PROFESSIONAL".equalsIgnoreCase(category)) {
                        return generateProfessionalFallbackQuiz(lesson);
                }

                // Default / General Fallback
                return generateGeneralFallbackQuiz(lesson);
        }

        private String generateSchoolFallbackQuiz(Lesson lesson) {
                List<Map<String, Object>> questions = new ArrayList<>();
                String title = lesson.getTitle();

                // Q1: Simple Comprehension
                Map<String, Object> q1 = new HashMap<>();
                q1.put("question", "What is " + title + " about?");
                q1.put("options", List.of("Learning something new and exciting", "Cooking food", "Playing video games",
                                "Sleeping"));
                q1.put("correctAnswer", 0);
                questions.add(q1);

                // Q2: True/False style
                Map<String, Object> q2 = new HashMap<>();
                q2.put("question", "Is learning about " + title + " useful?");
                q2.put("options", List.of("Yes, it helps us understand the world", "No, it is boring",
                                "Maybe, but only for adults", "I don't know"));
                q2.put("correctAnswer", 0);
                questions.add(q2);

                // Q3: Identification (Generic)
                Map<String, Object> q3 = new HashMap<>();
                q3.put("question", "Which of these is related to " + title + "?");
                q3.put("options",
                                List.of("Study and Practice", "Eating Ice Cream", "Flying to the Moon", "Watching TV"));
                q3.put("correctAnswer", 0);
                questions.add(q3);

                return serializeQuestions(questions);
        }

        private String generateEngineeringFallbackQuiz(Lesson lesson) {
                // ... logic for Engineering specific fallback (reusing existing logic
                // essentially but verifying)
                return generateGeneralFallbackQuiz(lesson); // For now, Engineering falls back to General which is
                                                            // already technical enough
        }

        private String generateProfessionalFallbackQuiz(Lesson lesson) {
                List<Map<String, Object>> questions = new ArrayList<>();
                String title = lesson.getTitle();

                // Q1: Strategy
                Map<String, Object> q1 = new HashMap<>();
                q1.put("question", "How does " + title + " impact business strategy?");
                q1.put("options", List.of("It improves efficiency and capability", "It reduces team morale",
                                "It has no impact", "It increases costs only"));
                q1.put("correctAnswer", 0);
                questions.add(q1);

                // Q2: Implementation
                Map<String, Object> q2 = new HashMap<>();
                q2.put("question", "What is a key consideration when implementing " + title + "?");
                q2.put("options", List.of("Scalability and Maintenance", "Adding as many features as possible",
                                "Ignoring user feedback", "Using the oldest technology"));
                q2.put("correctAnswer", 0);
                questions.add(q2);

                // Q3: Leadership
                Map<String, Object> q3 = new HashMap<>();
                q3.put("question", "As a leader, how should you approach " + title + "?");
                q3.put("options", List.of("With a clear roadmap and goals", "By micromanaging every detail",
                                "By ignoring it", "By assigning it to interns only"));
                q3.put("correctAnswer", 0);
                questions.add(q3);

                return serializeQuestions(questions);
        }

        private String generateGeneralFallbackQuiz(Lesson lesson) {
                List<Map<String, Object>> fallbackQuestions = new ArrayList<>();

                // Generate deterministic questions based on lesson content
                String content = lesson.getContent() != null ? lesson.getContent() : "";
                String title = lesson.getTitle() != null ? lesson.getTitle() : "this topic";

                // Question 1: General concept
                Map<String, Object> q1 = new HashMap<>();
                q1.put("question", "What is the main topic of this lesson?");
                q1.put("options", List.of(
                                title,
                                "Unrelated concept A",
                                "Unrelated concept B",
                                "Unrelated concept C"));
                q1.put("correctAnswer", 0);
                fallbackQuestions.add(q1);

                // Question 2: Based on content keywords
                if (content.toLowerCase().contains("encapsulation")) {
                        Map<String, Object> q2 = new HashMap<>();
                        q2.put("question", "What is Encapsulation in Object-Oriented Programming?");
                        q2.put("options", List.of(
                                        "Wrapping data and methods into a single unit",
                                        "Creating multiple instances of a class",
                                        "Inheriting properties from parent class",
                                        "Overloading methods with different parameters"));
                        q2.put("correctAnswer", 0);
                        fallbackQuestions.add(q2);
                } else if (content.toLowerCase().contains("polymorphism")) {
                        Map<String, Object> q2 = new HashMap<>();
                        q2.put("question", "What is Polymorphism?");
                        q2.put("options", List.of(
                                        "Ability of a variable, function or object to take on multiple forms",
                                        "Creating a single instance of a class",
                                        "Hiding implementation details",
                                        "Combining data and methods"));
                        q2.put("correctAnswer", 0);
                        fallbackQuestions.add(q2);
                } else if (content.toLowerCase().contains("dependency injection")
                                || content.toLowerCase().contains("di")) {
                        Map<String, Object> q2 = new HashMap<>();
                        q2.put("question", "What is Dependency Injection?");
                        q2.put("options", List.of(
                                        "A design pattern where objects do not create their dependencies",
                                        "A method to inject SQL queries",
                                        "A way to create singleton objects",
                                        "A technique to override methods"));
                        q2.put("correctAnswer", 0);
                        fallbackQuestions.add(q2);
                } else {
                        Map<String, Object> q2 = new HashMap<>();
                        q2.put("question", "Which statement best describes " + title + "?");
                        q2.put("options", List.of(
                                        "It is a fundamental concept in software development",
                                        "It is only used in legacy systems",
                                        "It is deprecated and no longer relevant",
                                        "It is specific to one programming language only"));
                        q2.put("correctAnswer", 0);
                        fallbackQuestions.add(q2);
                }

                // Question 3: Application question
                Map<String, Object> q3 = new HashMap<>();
                q3.put("question", "Why is understanding " + title + " important for developers?");
                q3.put("options", List.of(
                                "It helps write better, more maintainable code",
                                "It is only needed for academic purposes",
                                "It has no practical application",
                                "It is only used in interviews"));
                q3.put("correctAnswer", 0);
                fallbackQuestions.add(q3);

                // Question 4: Best practices
                Map<String, Object> q4 = new HashMap<>();
                q4.put("question", "When should you apply the concepts from this lesson?");
                q4.put("options", List.of(
                                "When designing and implementing software solutions",
                                "Only during code reviews",
                                "Never in production code",
                                "Only in small projects"));
                q4.put("correctAnswer", 0);
                fallbackQuestions.add(q4);

                // Question 5: Common misconception
                Map<String, Object> q5 = new HashMap<>();
                q5.put("question", "What is a common mistake when learning " + title + "?");
                q5.put("options", List.of(
                                "Not practicing with real code examples",
                                "Reading too much documentation",
                                "Asking too many questions",
                                "Writing too many tests"));
                q5.put("correctAnswer", 0);
                fallbackQuestions.add(q5);

                return serializeQuestions(fallbackQuestions);
        }

        private String serializeQuestions(List<Map<String, Object>> questions) {
                try {
                        String fallbackJson = objectMapper.writeValueAsString(questions);
                        log.info("✅ Generated {} fallback questions", questions.size());
                        log.debug("📋 Fallback quiz JSON: {}", fallbackJson);
                        return fallbackJson;
                } catch (Exception e) {
                        log.error("❌ CRITICAL: Failed to serialize fallback quiz", e);
                        return "[{\"question\":\"What did you learn from this lesson?\",\"options\":[\"Important concepts\",\"Nothing\",\"Random facts\",\"Unclear\"],\"correctAnswer\":0}]";
                }
        }

        public QuizAttempt saveAttempt(User user, Long lessonId, int score) {
                Lesson lesson = lessonRepository.findById(lessonId)
                                .orElseThrow(() -> new RuntimeException("Lesson not found"));

                QuizAttempt attempt = QuizAttempt.builder()
                                .user(user)
                                .lesson(lesson)
                                .score(score)
                                .difficulty("NORMAL")
                                .build();

                return quizAttemptRepository.save(attempt);
        }

        public List<QuizAttempt> getUserAttempts(User user) {
                return quizAttemptRepository.findByUser(user);
        }
}
