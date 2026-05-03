package com.vstand4u.assessiq.dto;

import lombok.Data;

@Data
public class SubmissionRequest {

    private Long userId;
    private Long questionId;
    private String code;
}