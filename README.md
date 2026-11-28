# 🎓 SmartLearn AI
### The Intelligent Education Platform

**From teaching "A for Apple" to toddlers to explaining "Ohm’s Law," "Thermodynamics," and "Microservices" to professionals.**

SmartLearn AI is a high-performance, production-ready platform that transforms static content into a personalized, grounded, and interactive learning journey.

Built with **Spring Boot 3.2** and **React 18**, it delivers industrial-grade AI orchestration focused on pedagogical quality and real-world scalability.

---

## 🚀 Why SmartLearn AI?

| Capability | Description |
|---|---|
| 🎓 **Teacher-First Philosophy** | Augments teachers with AI-assisted tooling rather than replacing human educators. |
| 🌍 **Universal Curriculum Support** | Adapts to standard curricula, from early childhood education to professional certifications. |
| 🏗️ **Adaptable Architecture** | Modular architecture designed for diverse educational domains and pedagogical requirements. |
| 📚 **Curated Categories** | Optimized learning paths for SCHOOL, PROFESSIONAL, and ENGINEERING domains. |
| 🔐 **Privacy & Control** | Teachers manage their own content, while administrators have a global view and management privileges. |
| 🧠 **Grounded AI Tutor** | Strict RAG-based grounding in course materials. |
| 💬 **Lesson-Aware Intelligence** | Contextual memory and reasoning across learning modules. |
| ⚡ **Adaptive Reliability** | Quizzes with fallback mechanisms during AI downtime and peak loads. |
| 📄 **Seamless Ingestion** | Automated PDF/PPT-to-lesson extraction. |
| 👥 **Multi-Role Ecosystem** | Tailored experiences for Students, Teachers, and Administrators. |

---

# ✨ Platform Features

## 🎓 1. Student Ecosystem

### Dual-Mode AI Tutor (RAG)

- **Teaching Mode:** Proactively guides students through lessons with step-by-step explanations.
- **Doubt Mode:** Answers specific questions using Retrieval-Augmented Generation (RAG), grounded strictly in course material to prevent hallucinations.

### Intelligent Learning Experience

- ⚡ **Response Caching:** Common student doubts are cached for 24 hours, ensuring sub-second response times for recurring questions.
- 🧠 **Adaptive Learning Path:** Personalized learning experiences based on current lessons.
- 📝 **Dynamic Quizzes:** AI-generated assessments tailored to lesson content.
- 🔄 **Exploration Cache:** Quizzes are pre-generated in the background to eliminate waiting times.
- 🛡️ **Reliability Layer:** Deterministic fallback logic ensures quiz availability even if the AI service temporarily scales or restarts.
- 🔊 **Natural Pedagogy (TTS):** Custom-tuned Text-to-Speech with a calm, instructional tone carefully adjusted for learning focus.
- 📊 **Mastery Matrix:** Real-time heatmaps of skill proficiency and concept mastery.

## 👩‍🏫 2. Teacher & Authoring Tools

- 🍎 **Teacher-First Design:** Enhances instructional reach while keeping educators in full control.
- 🛠️ **Management Console:** Powerful interface for structuring Courses, Modules, and Lessons.
- 📄 **Seamless Content Ingestion:** Automatically extracts lessons from existing PDFs and PowerPoints using integrated AI vision/parsing.
- 👁️ **Vision-Powered Ingestion:** AI-assisted OCR for diagrams, handwritten notes, and code screenshots.
- 🔄 **Instant Preview:** Switch into Student Mode with one click to experience content exactly as learners do.

## 🛡️ 3. Administrative Control

- 🚦 **Unified Role Switcher:** Global navigation allowing authorized users to seamlessly switch between Student, Teacher, and Admin perspectives.
- 👥 **Robust RBAC:** Advanced Role-Based Access Control and security safeguards, including protection of critical accounts from self-deletion.

---

# 🔐 Authentication & Security

## User Flows

| Action | Behavior |
|---|---|
| **Sign-Up** | Creating an account instantly establishes a Student profile, providing immediate access to the dashboard and personalized AI Tutor. |
| **Admin Sign-In** | Redirects to Admin Panel (User Management). |
| **Teacher Sign-In** | Redirects to Management Console (Course Management). |
| **Student Sign-In** | Redirects to Student Dashboard (Learning Content). |

## Security Architecture

- 🔑 **JWT Security:** Stateless authentication ensuring high performance and security.
- 🛡️ **STRIDE Analyzed:** Formal threat modeling applied to identify and mitigate security risks across the entire stack.

---

# 🏗️ System Architecture

## Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21, Spring Boot 3.2, Spring AI |
| **Database** | PostgreSQL 16 + pgvector (Vector Similarity Search) |
| **Frontend** | React 18, TailwindCSS, Lucide Icons |
| **AI Orchestration** | Ollama (Llama3 / Nomic-Embed-Text) |
| **Containerization** | Multi-stage Docker Compose deployments |

## 🌱 Automated Seeding (DataLoader)

The platform features an intelligent DataLoader that ensures a ready-to-learn state on first launch.

1. **System Accounts:** Automatically seeds default credentials for `admin`, `teacher`, and `student` roles.
2. **Course Library:** Populates a comprehensive Java Backend Development course with structured modules and lessons.
3. **Vector Store Warming:** Automatically indexes all lesson content into the vector store for immediate AI Tutor readiness.

---

# 🚀 Deployment Guide

## 1. Prerequisites

Make sure the following tools are installed:

- Java 21 & Maven
- Docker Desktop
- Ollama CLI (`ollama serve` and `ollama pull llama3`)

## 2. Quick Start

```bash
# Clone the repository
git clone https://github.com/shital-desai-dev/smartlearn-ai

# Enter the project directory
cd ai-edu-platform

# Start the complete ecosystem
docker-compose up -d --build
```

## 3. Application Access

| Service | URL |
|---|---|
| 🌐 User Portal | http://localhost:3000 |
| 📜 API Documentation | http://localhost:8080/swagger-ui.html |

### Demo Credentials

| Role | Username | Password |
|---|---|---|
| 🎓 Student | `student` | `Student@123` |
| 👩‍🏫 Teacher | `teacher` | `Teacher@123` |
| 🛡️ Admin | `admin` | `Admin@123` |

### 🛠️ Swagger UI – API Exploration

*Interactive documentation showcasing the depth and security of the SmartLearn AI endpoints.*

| Auth & Users | Content & AI |
|:---:|:---:|
| <img src="docs/images/swagger_ui_screenshot_1.png" width="400" alt="Swagger UI 1"> | <img src="docs/images/swagger_ui_screenshot_2.png" width="400" alt="Swagger UI 2"> |
| <img src="docs/images/swagger_ui_screenshot_3.png" width="400" alt="Swagger UI 3"> | <img src="docs/images/swagger_ui_screenshot_4.png" width="400" alt="Swagger UI 4"> |
| <img src="docs/images/swagger_ui_screenshot_5.png" width="400" alt="Swagger UI 5"> | |

---

# 📊 System Diagrams

## 🗺️ High-Level Architecture

*Visualizing the interaction between the User, React Frontend, Spring Boot Backend, and the AI Engine.*

<img src="docs/images/architecture.png" width="600" height="400" alt="System Architecture">

## 🔄 Sequence Diagram – RAG Flow

*The journey of a doubt: query embedding → grounded retrieval → context-aware response.*

<img src="docs/images/sequence_diagram.png" width="800" alt="Sequence Diagram">

## 🧬 Data Flow Diagrams (DFD)

| Level 0: Context | Level 1: Functional | Level 2: Detailed |
|:---:|:---:|:---:|
| <img src="docs/images/dfd_level_0.png" width="250" alt="DFD Level 0"> | <img src="docs/images/dfd_level_1.png" width="250" alt="DFD Level 1"> | <img src="docs/images/dfd_level_2.png" width="250" alt="DFD Level 2"> |

## 🗄️ Entity Relationship Diagram (ERD)

*Database schema illustrating relationships between Courses, Users, and the AI Tutor ecosystem.*

<img src="docs/images/smartlearn_db_entity_relationship.png" width="800" alt="Database ERD">

## 🛡️ Threat Model (STRIDE)

*Detailed analysis of security boundaries and vulnerability mitigations.*

<img src="docs/images/threat_model.png" width="600" height="400" alt="Threat Model">

---

# 🧠 AI Architecture – Unified RAG

SmartLearn AI uses a **Strict Context RAG System** to ensure reliability and prevent hallucinations.

## Core Philosophy

1. **Mandatory RAG:** No AI interaction occurs without grounded context (either lesson content or user memory).
2. **Context Guards:** Responses are filtered based on their relevance to the active mode.
3. **Strict Fallback Rules:** Open-domain knowledge is blocked unless explicitly allowed by the mode.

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
|---|---|---|---|
| **Global Tutor** | `/tutor` | User Memory | ✅ **Allowed:** Open-domain knowledge permitted. |
| **Teaching Mode** | `Lesson` | Lesson Content | ⚠️ **Restricted:** Only if topic is clearly educational/related. |
| **Doubt Mode** | `Lesson` | Lesson Content | 🛑 **Blocked:** Strict refusal if context is missing. |

---

# 📸 Application Screenshots

## 🎓 Student & Admin Experience

| Admin & Management | Learning Experience |
|:---:|:---:|
| <img src="docs/images/smartlearn_ai_admin_user_management_dashboard.png" width="400" alt="Admin Dashboard"> | <img src="docs/images/smartlearn_ai_student_dashboard_overview.png" width="400" alt="Student Dashboard"> |
| **Admin Dashboard** | **Student Dashboard** |
| <img src="docs/images/smartlearn_ai_mangement_console.png" width="400" alt="Management Console"> | <img src="docs/images/smartlearn_ai_student_learning_path_recommendations.png" width="400" alt="Learning Path"> |
| **Management Console** | **Learning Path** |
| <img src="docs/images/smartlearn_ai_create_new_course.png" width="400" alt="Create Course"> | <img src="docs/images/smartlearn_ai_quiz_page.png" width="400" alt="Quiz Interface"> |
| **Create Course** | **Quiz Interface** |
| <img src="docs/images/smartlearn_ai_create_new_module.png" width="400" alt="Create Module"> | <img src="docs/images/smartlearn_ai_correct_answer_in_quiz.png" width="400" alt="Correct Quiz Feedback"> |
| **Create Module** | **Quiz Feedback (Correct)** |
| <img src="docs/images/smartlearn_ai_create_new_lesson_with_upload_content_feature.png" width="400" alt="Create Lesson"> | <img src="docs/images/smartlearn_ai_incorrect_answer_in_quiz_with_correct_feedback.png" width="400" alt="Incorrect Quiz Feedback"> |
| **Create Lesson (Upload)** | **Quiz Feedback (Correction)** |
| <img src="docs/images/smartlearn_ai_ladmin_user_management_create_new.png" width="400" alt="Add New User"> | <img src="docs/images/smartlearn_ai_recomended_learning_path.png" width="400" alt="AI Recommendations"> |
| **Add New User** | **AI Recommendations** |

## 📊 Skills Matrix & Mastery Tracking

| Skills Matrix Views | Goal & Progress Tracking |
|:---:|:---:|
| <img src="docs/images/smartlearn_ai_skills_matrix_summary.png" width="400" alt="Summary Stats"> | <img src="docs/images/smartlearn_ai_skills_matrix_goal_selector.png" width="400" alt="Inline Goal Selector"> |
| **Summary Stats** | **Inline Goal Selector** |
| <img src="docs/images/smartlearn_ai_skills-matrix.png" width="400" alt="Main Matrix"> | <img src="docs/images/smartlearn_ai_skills_matrix_explore_paths.png" width="400" alt="Explore Categories"> |
| **Main Matrix** | **Explore Categories** |
| <img src="docs/images/smartlearn_ai_skills_matrix_for_global_path.png" width="400" alt="Global Path Matrix"> | <img src="docs/images/smartlearn_ai_skills_matrix_for_professional_course.png" width="400" alt="Professional Path Matrix"> |
| **Global Path Matrix** | **Professional Path Matrix** |
| <img src="docs/images/smartlearn_ai_school_curriculum_progress_tracking.png" width="400" alt="Detailed Tracking"> | |
| **Detailed Tracking** | |

## 🛡️ AI Guardrails & Grounding (RAG)

*Showcasing how the Dual-Mode Tutor strictly adheres to lesson content.*

| Teaching Mode Boundaries | Doubt Mode Refusals |
|:---:|:---:|
| <img src="docs/images/smartlearn_ai_teach__mode_handles_out_of_syllabus_que.png" width="400" alt="Teaching Mode"> | <img src="docs/images/smartlearn_ai_doubt_mode_handles_out_of_syllabus_que.png" width="400" alt="Doubt Mode"> |
| **Handling Off-Topic (Teaching)** | **Strict Refusal (Doubt)** |

## 🌐 Public Portals – Landing & Authentication

*The entry points for every user journey.*

| Landing Page | Auth Flows |
|:---:|:---:|
| <img src="docs/images/smartlearn_ai_landing_page.png" width="400" alt="Home"> | <img src="docs/images/smartlearn_ai_sign_in_page.png" width="400" alt="Sign In"> |
| **Home** | **Sign-In** |
| | <img src="docs/images/smartlearn_ai_signup_page.png" width="400" alt="Sign Up"> |
| | **Sign-Up** |

---

# 🔮 Future Vision & Roadmap

SmartLearn AI is built with a long-term vision to democratize quality education through ethical AI.

### 🌐 Multi-Language Learning (Core Vision)

- **AI Tutor in Regional Languages:** Native support for Hindi, Marathi, Tamil, Telugu, and more.
- **Real-Time Switching:** Seamlessly toggle languages during a lesson for better concept grasping.
- **Cultural Adaptation:** Explanations that use culturally relevant examples, not just direct translation.

### 📸 Vision-Based Learning

- **Handwritten Notes Support:** Upload photos of class notes or whiteboards; the AI digitizes and explains them.
- **Diagram Understanding:** Snap a picture of a textbook diagram (e.g., Biology, Circuits) to get an instant AI breakdown.
- **Code From Screenshots:** Debug code directly from images or screenshots.

### 🏫 School Education (Classes 1–10)

- **Foundational Learning:** Expansion beyond engineering to support school curriculums.
- **Story-Based Explanations:** AI personas that explain complex topics using stories and visuals for younger kids.
- **Smart Difficulty Adjustment:** Automatically simplifies or deepens content based on the child's age and understanding.

### 👨‍👩‍👧‍👦 Parent Dashboard (Non-Tech Friendly)

- **Vernacular Insights:** Performance reports delivered in the parent's native language.
- **Voice-Based Summaries:** "How did my child do today?" – AI answers via voice for parents who struggle with reading apps.
- **Simple Metrics:** Focus on effort and understanding rather than complex graphs.

### 📰 Daily Knowledge & Current Affairs

- **AI News Curator:** Summarizes daily news (The Hindu, Indian Express) into student-friendly snippets.
- **Exam Prep Alignment:** Automatically links news events to syllabus topics for UPSC/Banking aspirants.

### ⚡ Memory Cheat Sheets

- **Instant Revision:** AI generates one-page summary sheets for exams based on the student's weak areas.
- **Formula & Concept Refreshers:** Personalized last-minute review guides.

### 🤝 Ethical Positioning

- **Teacher-Centric:** We are **NOT** replacing teachers. SmartLearn AI is designed to be a 24/7 teaching assistant and doubt solver.
- **Human-in-the-Loop:** Teachers remain the primary mentors; AI handles the repetitive groundwork.

---

# 🛠️ Technical Roadmap

| Area | Planned Enhancements |
|---|---|
| 🔐 **Security** | Secure password reset & account recovery. |
| 📈 **Adaptive Learning** | AI-driven difficulty adjustment based on performance. |
| 📊 **Analytics** | Advanced learner progress & instructor insights. |
| 📂 **Authoring** | Teacher-focused version control for course content. |
| 🚀 **Performance** | Distributed caching & asynchronous AI pipelines. |
| 📱 **Mobility** | Mobile-first responsive design & offline learning support. |
| 🏢 **Enterprise** | Full SSO integration and multi-tenant support. |
| 🗣️ **Next-Gen TTS** | Neural AI voices with emotionally adaptive tone and pacing. |
| 👁️ **Vision-Powered Ingestion** | AI-assisted OCR for diagrams, handwritten notes, and code screenshots. |

---

# 🔐 Production Hardening (Mandatory)

For security, all secrets must be provided via environment variables. The application will not start without these.

| Variable | Description |
|---|---|
| `JWT_SECRET` | 64-character hex string (`openssl rand -hex 32`) |
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `SEED_ADMIN_PASSWORD` | Seed password for `admin` account |
| `SEED_STUDENT_PASSWORD` | Seed password for `student` account |
| `SEED_TEACHER_PASSWORD` | Seed password for `teacher` account |

Refer to `.env.example` for a complete list.

---

### 🎓 SmartLearn AI
*Revolutionizing the way we learn through grounded intelligence.*

