package com.smartlearn.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RecommendationDTO {
    private Long courseId;
    private String courseTitle;
    private Long nextModuleId;
    private String nextModuleTitle;
    private Long nextLessonId;
    private String nextLessonTitle;
    private String status; // IN_PROGRESS, COMPLETED, NOT_STARTED
    private int priority;
    private String aiReason;
    private String category;
}
