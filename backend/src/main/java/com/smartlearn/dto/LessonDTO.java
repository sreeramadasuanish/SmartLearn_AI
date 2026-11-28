package com.smartlearn.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LessonDTO {
    private Long id;
    private String title;
    private String content;
    private Long moduleId;
    private String moduleTitle;
    private Long courseId;
    private String courseTitle;
}
