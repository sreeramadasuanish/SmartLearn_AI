# Unified RAG & Memory Architecture

This document outlines the strict context-aware architecture used in SmartLearn AI's Tutor Service.

## Core Philosophy
1.  **Mandatory RAG**: No AI interaction occurs without grounded context (either lesson content or user memory).
2.  **Context Guards**: Responses are filtered based on their relevance to the active mode.
3.  **Strict Fallback Rules**: Open-domain knowledge is blocked unless explicitly allowed by the mode.

## Visual Workflow

```mermaid
graph TD
    A[User Question] --> B[TutorController]
    B --> C[TutorService]
    C --> D[(PgVector Store)]
    C --> E[(Chat History)]
    D --> F[Lesson Context]
    E --> G[Memory Context]
    F & G --> H{Context Guard}
    H --> I[Prompt Construction]
    I --> J[Ollama LLM]
    J --> K[Grounded Response]
    
    subgraph "Mode Logic"
    L[Doubt: Strict]
    M[Teaching: Guided]
    N[Global: Open]
    end
    C -.-> L
    C -.-> M
    C -.-> N
```

## Modes & Behavior

| Mode | Route | RAG Source | Fallback Policy |
| :--- | :--- | :--- | :--- |
| **Global Tutor** | `/tutor` | User Memory | **Allowed**: Open-domain knowledge permitted. |
| **Teaching Mode** | `Lesson` | Lesson Content | **Restricted**: Only if topic is clearly educational/related. |
| **Doubt Mode** | `Lesson` | Lesson Content | **Blocked**: Strict refusal if context is missing. |
