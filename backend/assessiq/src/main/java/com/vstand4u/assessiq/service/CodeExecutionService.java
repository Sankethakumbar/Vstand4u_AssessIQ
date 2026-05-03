package com.vstand4u.assessiq.service;

import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.TimeUnit;

@Service
public class CodeExecutionService {

    /**
     * Executes Python code by writing it to a temp file and running it with the system Python interpreter.
     * stdin input is piped in from the 'input' string.
     */
    public String execute(String code, String input) {
        Path tempFile = null;
        try {
            // Write code to a temporary .py file
            tempFile = Files.createTempFile("assessiq_", ".py");
            Files.writeString(tempFile, code);

            // Build the process: try python3 first, then python
            ProcessBuilder pb = null;
            for (String pyCmd : new String[]{"python", "python3"}) {
                try {
                    pb = new ProcessBuilder(pyCmd, tempFile.toString());
                    pb.redirectErrorStream(true); // merge stderr into stdout
                    break;
                } catch (Exception e) {
                    pb = null;
                }
            }

            if (pb == null) {
                return "Error: Python interpreter not found on this system.";
            }

            Process process = pb.start();

            // Send input to stdin
            if (input != null && !input.isEmpty()) {
                try (OutputStream stdin = process.getOutputStream()) {
                    stdin.write(input.getBytes());
                    stdin.flush();
                }
            } else {
                process.getOutputStream().close();
            }

            // Read output
            StringBuilder output = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line).append("\n");
                }
            }

            // Wait up to 10 seconds
            boolean finished = process.waitFor(10, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                return "Error: Code execution timed out (10 seconds limit).";
            }

            String result = output.toString().trim();
            return result.isEmpty() ? "(No output produced)" : result;

        } catch (Exception e) {
            return "Execution Error: " + e.getMessage();
        } finally {
            if (tempFile != null) {
                try { Files.deleteIfExists(tempFile); } catch (Exception ignored) {}
            }
        }
    }
}
