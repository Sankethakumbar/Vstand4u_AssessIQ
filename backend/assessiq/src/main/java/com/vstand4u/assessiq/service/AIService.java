package com.vstand4u.assessiq.service;

import org.springframework.stereotype.Service;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;

@Service
public class AIService {

    /**
     * Called by SubmissionController after deterministic scoring.
     * Score is already calculated from test-case execution.
     * This method ONLY generates the feedback text for the student.
     */
    public AIResponse evaluateForFeedback(String prompt) {
        String response = callAI(prompt);
        if (response.startsWith("AI Error") || response.isBlank()) {
            // Fallback feedback when AI is offline
            return new AIResponse(0, "Good effort! Keep practicing to strengthen your solution.");
        }
        String feedback = cleanFeedback(response);
        // Trim the feedback to a reasonable length
        return new AIResponse(0, limitWords(feedback, 40));
    }

    /**
     * Runs Python code via Ollama AI (kept for fallback use if needed).
     */
    public String executeCode(String code, String input) {
        String prompt =
            "Act as a Python code executor. Execute the following code exactly as Python would.\n" +
            "Code:\n" + code + "\n\n" +
            "Standard Input (stdin):\n" + (input != null && !input.isEmpty() ? input : "(none)") + "\n\n" +
            "Return ONLY the exact terminal output — no explanations, no markdown. " +
            "If there is an error, return the Python error message.";

        String response = callAI(prompt);
        if (response.startsWith("AI Error")) {
            return buildMockOutput(code, input);
        }
        return cleanFeedback(response);
    }

    private String buildMockOutput(String code, String input) {
        if (code == null || code.trim().isEmpty()) return "(no code to run)";
        if (code.contains("print") && code.contains("input")) {
            return "(Mock) Program accepted input: " + (input != null ? input.trim() : "None") + "\nLogic processed.";
        }
        if (code.contains("print")) {
            String lc = code.toLowerCase();
            if (lc.contains("\"hello\"") || lc.contains("'hello'")) return "Hello";
            if (lc.contains("\"hello world\"") || lc.contains("'hello world'")) return "Hello World";
            return "(Mock) Code executed successfully.";
        }
        return "(Mock) Execution complete. No output produced.";
    }

    private String callAI(String prompt) {
        try {
            URL url = new URL("http://localhost:11434/api/generate");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(30000);
            conn.setDoOutput(true);

            String safePrompt = prompt
                    .replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r");

            String body = "{"
                    + "\"model\":\"tinyllama\","
                    + "\"prompt\":\"" + safePrompt + "\","
                    + "\"stream\":false"
                    + "}";

            try (OutputStream os = conn.getOutputStream()) {
                os.write(body.getBytes("utf-8"));
                os.flush();
            }

            int status = conn.getResponseCode();
            BufferedReader br = new BufferedReader(new InputStreamReader(
                status == 200 ? conn.getInputStream() : conn.getErrorStream()
            ));

            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            return sb.toString();

        } catch (Exception e) {
            return "AI Error: " + e.getMessage();
        }
    }

    private String cleanFeedback(String text) {
        if (text == null) return "";
        if (text.contains("\"response\":\"")) {
            int start = text.indexOf("\"response\":\"") + 12;
            int end = text.indexOf("\",\"done\"", start);
            if (end != -1) text = text.substring(start, end);
        }
        return text.replace("\\n", "\n").replace("\\\"", "\"").trim();
    }

    private String limitWords(String text, int maxWords) {
        if (text == null) return "";
        String[] words = text.split("\\s+");
        if (words.length <= maxWords) return text;
        StringBuilder limited = new StringBuilder();
        for (int i = 0; i < maxWords; i++) limited.append(words[i]).append(" ");
        return limited.toString().trim();
    }
}