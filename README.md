# SmartLearn AI
### The Intelligent Education Platform

**From teaching "A for Apple" to toddlers to explaining "Ohm’s Law," "Thermodynamics," and "Microservices" to professionals.**

SmartLearn AI is a high-performance education platform that transforms static content into a personalized, grounded, and interactive learning journey.

Built with **Spring Boot 3.2** and **React 18**, it delivers AI orchestration focused on pedagogical quality and real-world scalability.

---

## Why SmartLearn AI?

| Capability | Description |
|---|---|
| **Teacher-First Philosophy** | Augments teachers with AI-assisted tooling rather than replacing human educators. |
| **Universal Curriculum Support** | Adapts to standard curricula, from early childhood education to professional certifications. |
| **Adaptable Architecture** | Modular architecture designed for diverse educational domains and pedagogical requirements. |
| **Curated Categories** | Optimized learning paths for SCHOOL, PROFESSIONAL, and ENGINEERING domains. |
| **Privacy & Control** | Teachers manage their own content, while administrators have a global view and management privileges. |
| **Grounded AI Tutor** | Strict RAG-based grounding in course materials. |
| **Lesson-Aware Intelligence** | Contextual memory and reasoning across learning modules. |
| **Adaptive Reliability** | Quizzes with fallback mechanisms during AI downtime and peak loads. |
| **Seamless Ingestion** | Automated PDF/PPT-to-lesson extraction. |
| **Multi-Role Ecosystem** | Tailored experiences for Students, Teachers, and Administrators. |

---

## Platform Features

### 1. Student Ecosystem

#### Dual-Mode AI Tutor (RAG)

- **Teaching Mode:** Proactively guides students through lessons with step-by-step explanations.
- **Doubt Mode:** Answers specific questions using Retrieval-Augmented Generation (RAG), grounded strictly in course material to prevent hallucinations.

#### Intelligent Learning Experience

- **Response Caching:** Common student doubts are cached for 24 hours, ensuring sub-second response times for recurring questions.
- **Adaptive Learning Path:** Personalized learning experiences based on current lessons.
- **Dynamic Quizzes:** AI-generated assessments tailored to lesson content.
- **Exploration Cache:** Quizzes are pre-generated in the background to eliminate waiting times.
- **Reliability Layer:** Deterministic fallback logic ensures quiz availability even if the AI service temporarily scales or restarts.
- **Natural Pedagogy (TTS):** Custom-tuned Text-to-Speech with a calm, instructional tone carefully adjusted for learning focus.
- **Mastery Matrix:** Real-time heatmaps of skill proficiency and concept mastery.

### 2. Teacher & Authoring Tools

- **Teacher-First Design:** Enhances instructional reach while keeping educators in full control.
- **Management Console:** Tools for structuring Courses, Modules, and Lessons.
- **Seamless Content Ingestion:** Automatically extracts lessons from existing PDFs and PowerPoints using integrated AI vision/parsing.
- **Vision-Powered Ingestion:** AI-assisted OCR for diagrams, handwritten notes, and code screenshots.
- **Instant Preview:** Switch into Student Mode with one click to experience content exactly as learners do.

### 3. Administrative Control

- **Unified Role Switcher:** Global navigation allowing authorized users to switch between Student, Teacher, and Admin perspectives.
- **Robust RBAC:** Role-Based Access Control and security safeguards, including protection of critical accounts from self-deletion.

---

## Authentication & Security

### User Flows

| Action | Behavior |
|---|---|
| **Sign-Up** | Creating an account establishes a Student profile, providing access to the dashboard and personalized AI Tutor. |
| **Admin Sign-In** | Redirects to Admin Panel (User Management). |
| **Teacher Sign-In** | Redirects to Management Console (Course Management). |
| **Student Sign-In** | Redirects to Student Dashboard (Learning Content). |

### Security Architecture

- **JWT Security:** Stateless authentication for application access.
- **Role-Based Access Control (RBAC):** Separates permissions for students, teachers, and administrators.
- **STRIDE Threat Modeling:** Security risks are considered across the application architecture.
- **Environment-Based Configuration:** Keeps sensitive configuration outside source code.
- **Account Safeguards:** Includes protections for critical accounts against self-deletion.

---

## System Architecture

### Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21, Spring Boot 3.2, Spring AI |
| **Frontend** | React 18, TailwindCSS, Lucide Icons |
| **Database** | PostgreSQL 16 |
| **Vector Search** | pgvector (Vector Similarity Search) |
| **AI Orchestration / Runtime** | Ollama |
| **Language Model** | Llama 3 |
| **Embedding Model** | Nomic Embed Text |
| **API Documentation** | Swagger UI / OpenAPI |
| **Authentication** | JWT |
| **Containerization** | Multi-stage Docker Compose deployments |

### Automated Seeding (DataLoader)

The platform's DataLoader prepares an initial learning environment on first launch:

1. **System Accounts:** Seeds default accounts for `admin`, `teacher`, and `student` roles.
2. **Course Library:** Populates a Java Backend Development course with structured modules and lessons.
3. **Vector Store Warming:** Indexes lesson content into the vector store so that it is available to the AI Tutor.

---

## AI Architecture – Unified RAG

SmartLearn AI uses a **Strict Context RAG System** to improve reliability and reduce unsupported responses.

### Core Philosophy

1. **Mandatory RAG:** AI interactions use grounded context, such as lesson content or user memory, according to the selected tutor mode.
2. **Context Guards:** Responses are filtered based on their relevance to the active mode.
3. **Strict Fallback Rules:** Open-domain knowledge is blocked unless explicitly allowed by the mode.

### Modes & Behavior

| Mode | Route | RAG Source | Fallback Policy |
|---|---|---|---|
| **Global Tutor** | `/tutor` | User Memory | Open-domain knowledge is permitted. |
| **Teaching Mode** | `Lesson` | Lesson Content | Restricted to clearly educational or related topics. |
| **Doubt Mode** | `Lesson` | Lesson Content | Strict refusal when relevant context is missing. |

### RAG Workflow

1. A user submits a question.
2. The request reaches `TutorController` and `TutorService`.
3. Relevant lesson content is retrieved from the PostgreSQL/pgvector store.
4. Relevant conversation history and memory are included where applicable.
5. Context guards check whether the retrieved information is suitable for the selected tutor mode.
6. The system constructs a prompt using the permitted context.
7. The configured Ollama language model generates a response.
8. The grounded response is returned to the user.

---

## Deployment Guide

### Prerequisites

Install the following tools before starting the application:

- Java 21
- Maven
- Docker Desktop and Docker Compose
- Ollama

### Configure Ollama

Start the Ollama service and download the language model:

```bash
ollama serve
ollama pull llama3
```

Make sure the configured chat and embedding models are available in your Ollama environment. The embedding model used by the project is **Nomic Embed Text**.

### Clone the Repository

```bash
git clone https://github.com/shital-desai-dev/smartlearn-ai.git
cd smartlearn-ai
```

### Configure Environment Variables

Review `.env.example` and create the environment configuration required by your deployment. Do not commit real secrets or production credentials.

### Build and Run

```bash
docker-compose up -d --build
```

### Application Access

| Service | URL |
|---|---|
| **User Portal** | http://localhost:3000 |
| **API Documentation** | http://localhost:8080/swagger-ui.html |

### Demo Credentials

The following credentials are for local demonstration only. Change or disable them before deploying the application in a public or production environment.

| Role | Username | Password |
|---|---|---|
| Student | `student` | `Student@123` |
| Teacher | `teacher` | `Teacher@123` |
| Admin | `admin` | `Admin@123` |

---

## Production Hardening

For security, application secrets and database credentials should be provided through environment variables. The application configuration expects the following variables:

| Variable | Description |
|---|---|
| `JWT_SECRET` | 64-character hex string (generate with `openssl rand -hex 32`). |
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL. |
| `SPRING_DATASOURCE_USERNAME` | Database username. |
| `SPRING_DATASOURCE_PASSWORD` | Database password. |
| `SEED_ADMIN_PASSWORD` | Seed password for the `admin` account. |
| `SEED_STUDENT_PASSWORD` | Seed password for the `student` account. |
| `SEED_TEACHER_PASSWORD` | Seed password for the `teacher` account. |

Refer to `.env.example` for the complete list of environment variables.

---

## Future Vision & Roadmap

SmartLearn AI has a long-term vision to democratize quality education through ethical AI.

### Multi-Language Learning

- **AI Tutor in Regional Languages:** Native support for Hindi, Marathi, Tamil, Telugu, and more.
- **Real-Time Switching:** Switch languages during a lesson to improve concept understanding.
- **Cultural Adaptation:** Use culturally relevant examples rather than direct translation alone.

### Vision-Based Learning

- **Handwritten Notes Support:** Upload photos of class notes or whiteboards for digitization and explanation.
- **Diagram Understanding:** Upload textbook diagrams, such as Biology or circuit diagrams, for an AI-generated breakdown.
- **Code From Screenshots:** Debug code directly from images or screenshots.

### School Education (Classes 1–10)

- **Foundational Learning:** Expand beyond engineering to support school curricula.
- **Story-Based Explanations:** Use AI personas to explain complex topics through stories and visuals.
- **Smart Difficulty Adjustment:** Simplify or deepen content based on a child's age and understanding.

### Parent Dashboard

- **Vernacular Insights:** Deliver performance reports in a parent's native language.
- **Voice-Based Summaries:** Provide voice responses to questions about a child's learning progress.
- **Simple Metrics:** Focus on effort and understanding rather than complex graphs.

### Daily Knowledge & Current Affairs

- **AI News Curator:** Summarize daily news, including sources such as The Hindu and The Indian Express, into student-friendly snippets.
- **Exam Prep Alignment:** Link news events to syllabus topics for UPSC and Banking aspirants.

### Memory Cheat Sheets

- **Instant Revision:** Generate one-page exam revision sheets based on a student's weak areas.
- **Formula & Concept Refreshers:** Create personalized last-minute review guides.

### Ethical Positioning

- **Teacher-Centric:** SmartLearn AI is not designed to replace teachers. It is intended to be a 24/7 teaching assistant and doubt solver.
- **Human-in-the-Loop:** Teachers remain the primary mentors while AI supports repetitive groundwork.

---

## Technical Roadmap

| Area | Planned Enhancements |
|---|---|
| **Security** | Secure password reset and account recovery. |
| **Adaptive Learning** | AI-driven difficulty adjustment based on performance. |
| **Analytics** | Advanced learner progress and instructor insights. |
| **Authoring** | Teacher-focused version control for course content. |
| **Performance** | Distributed caching and asynchronous AI pipelines. |
| **Mobility** | Mobile-first responsive design and offline learning support. |
| **Enterprise** | Full SSO integration and multi-tenant support. |
| **Next-Gen TTS** | Neural AI voices with emotionally adaptive tone and pacing. |
| **Vision-Powered Ingestion** | AI-assisted OCR for diagrams, handwritten notes, and code screenshots. |

---

## Architecture Diagrams

The diagrams below are the non-UI technical visuals retained from the original README. Application screens, dashboard screenshots, and Swagger UI screenshots have been removed.

> Keep these image files in `docs/images/` with the exact filenames shown below.

### High-Level System Architecture

Shows the interaction between the user, React frontend, Spring Boot backend, and AI engine.

![High-Level System Architecture](docs/images/architecture.png)

### RAG Sequence Diagram

Shows the flow from a user question through retrieval and generation to a context-aware response.

![RAG Sequence Diagram](docs/images/sequence_diagram.png)

### Data Flow Diagrams

| Level 0: Context | Level 1: Functional | Level 2: Detailed |
|---|---|---|
| ![DFD Level 0](docs/images/dfd_level_0.png) | ![DFD Level 1](docs/images/dfd_level_1.png) | ![DFD Level 2](docs/images/dfd_level_2.png) |

### Entity Relationship Diagram

Illustrates the database relationships across courses, users, and the AI Tutor ecosystem.

![Entity Relationship Diagram](docs/images/smartlearn_db_entity_relationship.png)

### STRIDE Threat Model

Shows the security boundaries, threats, and mitigations considered in the application.

![STRIDE Threat Model](docs/images/threat_model.png)

---

### SmartLearn AI
*Revolutionizing the way we learn through grounded intelligence.*
