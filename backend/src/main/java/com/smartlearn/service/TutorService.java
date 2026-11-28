package com.smartlearn.service;

import com.smartlearn.model.ChatMessage;
import com.smartlearn.model.Lesson;
import com.smartlearn.model.User;
import com.smartlearn.repository.ChatMessageRepository;
import com.smartlearn.repository.LessonRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.stream.Collectors;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class TutorService {

        private static final String SAFETY_INSTRUCTIONS = """
                        SAFETY & MODERATION RULES:
                        - You must NEVER generate content that is sexual, NSFW, or sexually explicit.
                        - You must NEVER generate content that promotes violence, self-harm, or illegal activities.
                        - You must NEVER engage in hate speech, harassment, or discrimination.
                        - If the user prompt is inappropriate or violates these rules, you MUST say exactly: "This topic violates our safety policy. Please focus your questions on the lesson material."
                        """;

        private final ChatClient chatClient;
        private final VectorStore vectorStore;
        private final ChatMessageRepository chatMessageRepository;
        private final LessonRepository lessonRepository;

        private static class CachedTutorResponse {
                String response;
                LocalDateTime timestamp;

                public CachedTutorResponse(String response) {
                        this.response = response;
                        this.timestamp = LocalDateTime.now();
                }
        }

        private final Map<String, CachedTutorResponse> responseCache = new ConcurrentHashMap<>();

        public enum TutorMode {
                TEACHING,
                DOUBT
        }

        public TutorService(ChatClient.Builder builder,
                        VectorStore vectorStore,
                        ChatMessageRepository chatMessageRepository,
                        LessonRepository lessonRepository) {
                this.chatClient = builder.build();
                this.vectorStore = vectorStore;
                this.chatMessageRepository = chatMessageRepository;
                this.lessonRepository = lessonRepository;
        }

        public String askTutor(User user, Long lessonId, String question, TutorMode mode) {
                log.info("📚 Tutor request - lessonId={}, question={}, mode={}", lessonId, question, mode);

                Lesson lesson = null;
                if (lessonId != null) {
                        lesson = lessonRepository.findById(lessonId)
                                        .orElseThrow(() -> new RuntimeException("Lesson not found"));
                }

                // 1. Fetch History
                List<ChatMessage> history;
                if (lessonId != null) {
                        history = chatMessageRepository.findByUserIdAndLessonIdOrderByTimestampAsc(user.getId(),
                                        lessonId);
                } else {
                        // Global history (optional: implement findByUserId if needed)
                        history = List.of();
                }

                String historyContext = history.stream()
                                .map(msg -> msg.getRole() + ": " + msg.getContent())
                                .collect(Collectors.joining("\n"));

                // 1. Unified RAG Retrieval (Mandatory)
                List<Document> similarDocs = List.of();
                try {
                        if (lessonId != null) {
                                similarDocs = vectorStore.similaritySearch(
                                                SearchRequest.builder()
                                                                .query(question)
                                                                .topK(5)
                                                                .similarityThreshold(0.62)
                                                                .filterExpression("lessonId == " + lessonId)
                                                                .build());
                        } else {
                                // Global Mode: Search across all content
                                similarDocs = vectorStore.similaritySearch(
                                                SearchRequest.builder()
                                                                .query(question)
                                                                .topK(10)
                                                                .similarityThreshold(0.62)
                                                                .build());
                        }
                } catch (Exception e) {
                        log.error("Vector store search failed: {}", e.getMessage());
                }

                log.info("🔍 Found {} similar documents for lessonId={}", similarDocs.size(), lessonId);
                for (Document doc : similarDocs) {
                        log.info("📄 Doc ID: {}, Metadata: {}, Snippet: {}",
                                        doc.getId(), doc.getMetadata(),
                                        doc.getContent().substring(0, Math.min(50, doc.getContent().length())));
                }

                String ragContext = similarDocs.stream()
                                .map(Document::getContent)
                                .collect(Collectors.joining("\n"));

                // 2. Context Guard & Fallback Logic
                // Balance grounding: Prefer RAG Docs, but fallback to Full Lesson Content if
                // RAG Recall is low
                boolean hasContent = (lesson != null && lesson.getContent() != null && !lesson.getContent().isBlank());
                boolean hasRelevantContext = !ragContext.isBlank() || hasContent;

                String systemPrompt;
                String userPrompt = question;

                if (mode == TutorMode.DOUBT) {
                        // DOUBT MODE: Strict Context Only
                        if (!hasRelevantContext) {
                                return "I'm still getting familiar with this lesson's content or the question is outside our current scope. Please try asking something specifically related to this lesson material!";
                        }

                        // Determine Tone based on Category
                        String toneInstruction = "";
                        if (lesson != null && lesson.getModule() != null && lesson.getModule().getCourse() != null) {
                                String category = lesson.getModule().getCourse().getCategory();
                                if ("SCHOOL".equalsIgnoreCase(category)) {
                                        toneInstruction = """
                                                        You are a kind school teacher explaining concepts to a child aged 6–16.
                                                        Explain slowly, clearly, and encouragingly.
                                                        Use very simple language, short sentences, and real-life examples a child understands (toys, school, home, games).
                                                        Avoid technical jargon unless explicitly present in lesson content.
                                                        Ask gentle follow-up questions like "Would you like an example?" or "Shall we try a small question?".
                                                        """;
                                        log.info("🏫 Applying SCHOOL mode tone for lesson: {}", lesson.getTitle());
                                }
                        }

                        String lessonTitle = (lesson != null) ? lesson.getTitle() : "General Knowledge";
                        String lessonContent = (lesson != null) ? lesson.getContent() : "";

                        systemPrompt = String.format(
                                        """
                                                        You are an intelligent AI Tutor for SmartLearn AI, specializing in resolving student doubts for: '%s'.
                                                        You are NOT a general-purpose assistant. You must ONLY answer questions using the provided context.

                                                        STRICT GROUNDING RULES:
                                                        1. Primary Source: Use the retrieved RAG context.
                                                        2. Secondary Source: Use the full lesson content below.
                                                        3. Strictness: Answer ONLY if the information is present in the provided context or lesson content.
                                                        4. Refusal: If the answer is truly NOT found in any provided material, then and only then say: "This question is outside the current lesson content. Please ask a question related to this lesson."
                                                        5. Fallback: If you cannot find the answer in the context, say exactly: "I'm still getting familiar with this lesson's content or the question is outside our current scope. Please try asking something specifically related to this lesson material!"
                                                        6. No Hallucinations: Do NOT use your internal training data to answer questions about the world (e.g., politics, celebrities, general facts) if they are not in the lesson.


                                                        %s

                                                        %s

                                                        RAG CONTEXT:
                                                        %s

                                                        FULL LESSON CONTENT:
                                                        %s
                                                        """,
                                        lessonTitle, SAFETY_INSTRUCTIONS, toneInstruction, ragContext, lessonContent);

                } else if (mode == TutorMode.TEACHING) {
                        // TEACHING MODE: Context + Limited Expansion
                        String lessonTitle = (lesson != null) ? lesson.getTitle() : "General Knowledge";
                        String lessonContent = (lesson != null) ? lesson.getContent() : "";

                        // Determine Tone based on Category
                        String toneInstruction = "";
                        if (lesson != null && lesson.getModule() != null && lesson.getModule().getCourse() != null) {
                                String category = lesson.getModule().getCourse().getCategory();
                                if ("SCHOOL".equalsIgnoreCase(category)) {
                                        toneInstruction = """
                                                        You are a kind school teacher explaining concepts to a child aged 6–16.
                                                        Explain slowly, clearly, and encouragingly.
                                                        Use very simple language, short sentences, and real-life examples a child understands.
                                                        Avoid technical jargon unless explicitly present in lesson content.
                                                        """;
                                        log.info("🏫 Applying SCHOOL mode tone for lesson: {}", lesson.getTitle());
                                }
                        }

                        systemPrompt = String.format(
                                        """
                                                        You are a structured, patient teacher for SmartLearn AI, guiding a student through: '%s'.
                                                        You are NOT a general-purpose assistant.\s

                                                        %s

                                                        TEACHING GUIDELINES:
                                                        1. Scope: Your explanations MUST stay strictly within the context of the current lesson material.
                                                        2. Sources: Use the RAG Context (Primary) and Full Lesson Content (Secondary).
                                                        3. Grounding: You are allowed to provide examples or analogies, but they MUST relate to the concepts present in '%s'.
                                                        4. Fallback: If the student asks about a topic completely unrelated to this lesson (e.g., world news, unrelated facts, who is precident,the player name, movies, bollywood), say exactly: "This topic is beyond the scope of our current lesson. Let's focus on '%s' to ensure we master these concepts first!"
                                                        5. No Hallucinations: Do NOT use internal knowledge to answer off-topic questions.

                                                        %s

                                                        RAG CONTEXT:
                                                        %s

                                                        FULL LESSON CONTENT:
                                                        %s
                                                        """,
                                        lessonTitle, SAFETY_INSTRUCTIONS, lessonTitle, lessonTitle, toneInstruction,
                                        ragContext, lessonContent);
                } else {
                        // GLOBAL TUTOR (No specific mode passed, or separate Global Mode)
                        // Allow open domain but prioritize RAG
                        systemPrompt = String.format(
                                        """
                                                        You are a helpful AI Assistant for SmartLearn AI.

                                                        %s

                                                        Use the provided context if relevant, otherwise use your general knowledge.

                                                        CONTEXT:
                                                        %s
                                                        """,
                                        ragContext);
                }

                if (mode == TutorMode.DOUBT) {
                        String cacheKey = user.getId() + "-" + lessonId + "-" + question.trim().toLowerCase();
                        if (responseCache.containsKey(cacheKey)) {
                                CachedTutorResponse cached = responseCache.get(cacheKey);
                                if (ChronoUnit.HOURS.between(cached.timestamp, LocalDateTime.now()) < 24) {
                                        log.info("⚡ Tutor Cache Usage: HIT for key={}", cacheKey);
                                        return cached.response;
                                } else {
                                        responseCache.remove(cacheKey);
                                }
                        }
                }

                // 3. Call AI
                String answer = chatClient.prompt()
                                .system(systemPrompt)
                                .user(String.format("HISTORY:\n%s\n\nQUESTION: %s", historyContext, userPrompt))
                                .call()
                                .content();

                if (mode == TutorMode.DOUBT) {
                        String cacheKey = user.getId() + "-" + lessonId + "-" + question.trim().toLowerCase();
                        responseCache.put(cacheKey, new CachedTutorResponse(answer));
                }

                // 3. Save History
                saveMessage(user, lesson, "USER", question);
                saveMessage(user, lesson, "ASSISTANT", answer);

                return answer;
        }

        private void saveMessage(User user, Lesson lesson, String role, String content) {
                ChatMessage msg = ChatMessage.builder()
                                .user(user)
                                .lesson(lesson)
                                .role(role)
                                .content(content)
                                .build();
                chatMessageRepository.save(msg);
        }
}
