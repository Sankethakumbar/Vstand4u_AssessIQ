package com.vstand4u.assessiq.dto;

import lombok.Data;

@Data
public class QuestionRequest {

    private String title;
    private String description;
    private String starterCode;
    private String correctAnswer;
    private String difficulty;
    private String constraints;
    private String sampleInput1;
    private String sampleOutput1;
    private String sampleInput2;
    private String sampleOutput2;
    private Long assessmentId;
}