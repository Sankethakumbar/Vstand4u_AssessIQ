package com.vstand4u.assessiq.controller;

import com.vstand4u.assessiq.dto.SubmissionRequest;
import com.vstand4u.assessiq.dto.SubmissionResponse;
import com.vstand4u.assessiq.model.Submission;
import com.vstand4u.assessiq.model.User;
import com.vstand4u.assessiq.model.Question;
import com.vstand4u.assessiq.repository.SubmissionRepository;
import com.vstand4u.assessiq.repository.UserRepository;
import com.vstand4u.assessiq.repository.QuestionRepository;
import com.vstand4u.assessiq.service.AIService;
import com.vstand4u.assessiq.service.AIResponse;
import com.vstand4u.assessiq.service.CodeExecutionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin // ✅ allow frontend calls
public class SubmissionController {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private AIService aiService;

    @Autowired
    private CodeExecutionService codeExecutionService;

    @PostMapping
    public SubmissionResponse submitAnswer(@RequestBody SubmissionRequest request) {

        try {
            System.out.println("Incoming request: " + request);

            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Question question = questionRepository.findById(request.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            String code = request.getCode();

            // ──────────────────────────────────────────────────────────
            // 🎯 DETERMINISTIC SCORING: Run code against sample test cases
            // ──────────────────────────────────────────────────────────
            int testsPassed = 0;
            int testsTotal  = 0;

            // Check if code is trivially empty/placeholder
            boolean hasRealCode = code != null
                    && !code.trim().isEmpty()
                    && !code.trim().equals("# Write your python code here...")
                    && (code.contains("(") || code.contains("=") || code.contains("if"));

            if (!hasRealCode) {
                // Score 0: no real code
                Submission submission = new Submission();
                submission.setUser(user);
                submission.setQuestion(question);
                submission.setCode(code);
                submission.setScore(0);
                submission.setFeedback("No meaningful code was submitted. Please write a proper solution.");
                submission.setSubmittedAt(LocalDateTime.now());
                Submission saved = submissionRepository.save(submission);
                return new SubmissionResponse(saved.getId(), question.getId(), 0, saved.getFeedback(), saved.getSubmittedAt());
            }

            // Test Case 1
            if (question.getSampleInput1() != null && question.getSampleOutput1() != null) {
                testsTotal++;
                String normalizedInput = normalizeInput(question.getSampleInput1());
                String actual = codeExecutionService.execute(code, normalizedInput).trim();
                String expected = question.getSampleOutput1().trim();
                if (actual.equalsIgnoreCase(expected)) testsPassed++;
                System.out.println("TC1 expected=[" + expected + "] actual=[" + actual + "]");
            }

            // Test Case 2
            if (question.getSampleInput2() != null && question.getSampleOutput2() != null) {
                testsTotal++;
                String normalizedInput = normalizeInput(question.getSampleInput2());
                String actual = codeExecutionService.execute(code, normalizedInput).trim();
                String expected = question.getSampleOutput2().trim();
                if (actual.equalsIgnoreCase(expected)) testsPassed++;
                System.out.println("TC2 expected=[" + expected + "] actual=[" + actual + "]");
            }

            // ──────────────────────────────────────────────────────────
            // 📊 MAP test results → 1-4 score
            // ──────────────────────────────────────────────────────────
            int score;
            if (testsTotal == 0) {
                // No sample cases defined → use heuristic
                score = hasRealCode ? 3 : 1;
            } else if (testsPassed == testsTotal) {
                score = 4; // All tests pass → Perfect
            } else if (testsPassed == testsTotal - 1) {
                score = 3; // One test fails → Good
            } else if (testsPassed > 0) {
                score = 2; // Some tests pass → Needs Work
            } else {
                score = 1; // All tests fail → Incorrect
            }

            // ──────────────────────────────────────────────────────────
            // 💬 AI FEEDBACK (text only, score is already determined)
            // ──────────────────────────────────────────────────────────
            String feedbackPrompt = String.format(
                "You are an AI tutor grading a student's code.\n" +
                "Problem: %s\n" +
                "Student's code:\n%s\n\n" +
                "Test results: %d out of %d test cases passed.\n" +
                "The student scored %d/4.\n\n" +
                "Write ONE short encouraging sentence of specific feedback (max 25 words). " +
                "Do NOT include the score in your feedback.",
                question.getDescription(), code, testsPassed, testsTotal, score
            );

            AIResponse ai = aiService.evaluateForFeedback(feedbackPrompt);
            String feedback = ai.getFeedback();

            // ──────────────────────────────────────────────────────────
            // 💾 Save & return
            // ──────────────────────────────────────────────────────────
            Submission submission = new Submission();
            submission.setUser(user);
            submission.setQuestion(question);
            submission.setCode(code);
            submission.setScore(score);
            submission.setFeedback(feedback);
            submission.setSubmittedAt(LocalDateTime.now());

            Submission saved = submissionRepository.save(submission);
            System.out.println("Saved. Score=" + score + " TestsPassed=" + testsPassed + "/" + testsTotal);

            return new SubmissionResponse(
                    saved.getId(),
                    question.getId(),
                    saved.getScore(),
                    saved.getFeedback(),
                    saved.getSubmittedAt()
            );

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Submission failed: " + e.getMessage());
        }
    }

    @GetMapping
    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    @GetMapping("/latest")
    public Submission getLatestSubmission(@RequestParam Long userId, @RequestParam Long questionId) {
        return submissionRepository.findFirstByUserIdAndQuestionIdOrderBySubmittedAtDesc(userId, questionId)
                .orElse(null);
    }

    @GetMapping("/history")
    public List<Submission> getSubmissionHistory(@RequestParam Long userId, @RequestParam Long questionId) {
        return submissionRepository.findAllByUserIdAndQuestionIdOrderBySubmittedAtDesc(userId, questionId);
    }

    @PostMapping("/run")
    public String runCode(@RequestBody java.util.Map<String, String> request) {
        String code = request.get("code");
        String input = request.get("input");
        return codeExecutionService.execute(code, input);
    }

    /**
     * Converts space-separated input tokens to newlines.
     * e.g. "5 5 5" → "5\n5\n5"  so each int(input()) call gets its own line.
     */
    private String normalizeInput(String input) {
        if (input == null) return "";
        if (input.contains("\n")) return input;
        String[] parts = input.trim().split("\\s+");
        if (parts.length <= 1) return input;
        return String.join("\n", parts);
    }
}