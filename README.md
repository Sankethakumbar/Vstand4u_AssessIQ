# VStand4u AssessIQ

**AssessIQ** is a modern, full-stack student coding assessment platform designed to provide interactive, real-time code evaluation and deterministic scoring. It features a robust administration dashboard for managing coding tests and a student-facing portal with real-time AI-powered feedback.

![AssessIQ Platform](https://img.shields.io/badge/Status-Active-brightgreen.svg)
![Spring Boot](https://img.shields.io/badge/Backend-Spring_Boot-green.svg)
![React](https://img.shields.io/badge/Frontend-React_Vite-blue.svg)

## 🌟 Key Features

### For Students
* **Live Coding Workspace:** An embedded code editor (Monaco Editor) for writing Python code.
* **Real-time Terminal Output:** Code is executed securely on the backend, streaming actual terminal output to the browser.
* **Deterministic Test-Case Scoring:** Solutions are rigorously evaluated against multiple hidden test cases.
* **AI Tutor Feedback:** Integrates with an offline AI model (Ollama / TinyLlama) to provide qualitative feedback without hallucinatory scoring.
* **Seamless Authentication:** Simple, frictionless login using a Name, Batch, and Unique VSN.

### For Administrators
* **Assessment Management:** Create, publish, and manage coding assessments and question sets.
* **Test Case Editor:** Input expected edge cases and validation logic to ensure students write robust code.
* **Analytics Dashboard:** View student progress, average scores, and completion rates in real-time.
* **Secure Access:** Dedicated Admin Login portal.

---

## 🏗️ Technology Stack

### Frontend
* **Framework:** React 18 with Vite
* **Styling:** Tailwind CSS
* **Routing:** React Router v6
* **Editor:** `@monaco-editor/react`
* **Icons:** `lucide-react`
* **HTTP Client:** Axios

### Backend
* **Framework:** Java 20 / Spring Boot 3.x
* **Database:** Spring Data JPA (Hibernate)
* **Code Execution Engine:** Custom `CodeExecutionService` using Java `ProcessBuilder` for running raw Python code natively.
* **AI Integration:** Direct REST communication with local Ollama models.

---

## 🚀 Getting Started

### Prerequisites
* **Java 20+** and Maven
* **Node.js 18+** and npm
* **Python 3.10+** (Added to System PATH for the execution engine)
* **Ollama** (Optional, for AI Feedback) running `tinyllama` model on port `11434`.

### 1. Starting the Backend (Spring Boot)

Navigate to the backend directory and run the application:

```bash
cd backend/assessiq
./mvnw spring-boot:run
```
The backend will automatically start on `http://localhost:8080`.

### 2. Starting the Frontend (React + Vite)

Open a new terminal, navigate to the frontend directory, install dependencies, and start the Vite dev server:

```bash
cd frontend
npm install
npm run dev
```
The frontend will be available at `http://localhost:5173`.

---

## 🔐 Default Credentials

### Admin Portal (`http://localhost:5173/admin-login`)
* **Email:** `admin@assessiq.com`
* **Password:** `admin123`

### Student Portal (`http://localhost:5173/login`)
* Simply enter any Name, Batch (e.g., "Batch A"), and a Unique VSN. The system automatically provisions a student account if one does not exist.

---

## 🛠️ Architecture Notes

* **Scoring Logic:** Originally built as a purely AI-evaluated system, the application was refactored to a **hybrid model**. Code logic is evaluated deterministically against structured test cases on the backend, guaranteeing accurate 1-4 scale scores. The AI is utilized strictly for generating qualitative tutor feedback based on the deterministic outcome.
* **Sandbox Execution:** The `CodeExecutionService` creates temporary `.py` files locally, pipes `stdin` input to the process, captures `stdout`/`stderr`, and cleans up the temporary files post-execution.

---

## 📄 License
This project is proprietary and confidential. Created for the VStand4u platform.
