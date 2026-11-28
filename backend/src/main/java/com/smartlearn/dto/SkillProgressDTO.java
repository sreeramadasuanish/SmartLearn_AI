package com.smartlearn.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SkillProgressDTO {
    private Long courseId;
    private String courseTitle;
    private int totalLessons;
    private int completedLessons;
    private double progressPercentage;
    private int averageScore;
    private String level; // "Novice", "Intermediate", "Expert"
    private Long nextLessonId;
    private String nextLessonTitle;
    private String category;
}
