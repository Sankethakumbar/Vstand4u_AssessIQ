package com.vstand4u.assessiq.dto;

import java.time.LocalDateTime;

public class SubmissionResponse {

    private Long submissionId;
    private Long questionId;
    private int score;
    private String feedback;
    private LocalDateTime submittedAt;

    public SubmissionResponse(Long submissionId, Long questionId, int score, String feedback,
            LocalDateTime submittedAt) {
        this.submissionId = submissionId;
        this.questionId = questionId;
        this.score = score;
        this.feedback = feedback;
        this.submittedAt = submittedAt;
    }

    public Long getSubmissionId() {
        return submissionId;
    }

    public Long getQuestionId() {
        return questionId;
    }

    public int getScore() {
        return score;
    }

    public String getFeedback() {
        return feedback;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }
}