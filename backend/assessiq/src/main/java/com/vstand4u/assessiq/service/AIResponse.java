package com.vstand4u.assessiq.service;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AIResponse {
    private int score;
    private String feedback;
}