package com.smartlearn.ai;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.SystemPromptTemplate;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AiGateway {

    private final ChatClient chatClient;
    private final EmbeddingModel embeddingModel;

    @Autowired
    public AiGateway(ChatModel chatModel, EmbeddingModel embeddingModel) {
        this.chatClient = ChatClient.create(chatModel);
        this.embeddingModel = embeddingModel;
    }

    public float[] embed(String text) {
        return embeddingModel.embed(text);
    }

    public String chat(String systemText, String userText) {
        return chatClient.prompt()
                .system(systemText)
                .user(userText)
                .call()
                .content();
    }

    public String chat(String userText) {
        return chat("You are a helpful AI tutor assistant.", userText);
    }

    // For RAG/Tutor where context is injected
    public String tutorChat(String systemText, String context, String question) {
        String finalSystemPrompt = systemText.replace("{context}", context);
        return chatClient.prompt()
                .system(finalSystemPrompt)
                .user(question)
                .call()
                .content();
    }

    public String generateQuiz(String topic, String difficulty) {
        String systemMsg = """
                You are a quiz generator. Generate 3 multiple choice questions for the topic: {topic} at {difficulty} level.
                Return ONLY valid JSON in format: [{"question":"", "options":["",""], "correctIndex":0}].
                Do not include markdown formatting like ```json.
                """;
        SystemPromptTemplate template = new SystemPromptTemplate(systemMsg);
        Prompt prompt = template.create(Map.of("topic", topic, "difficulty", difficulty));

        // We use the prompt structure directly
        String content = chatClient.prompt(prompt).call().content();
        return content != null ? content : "";
    }
}
