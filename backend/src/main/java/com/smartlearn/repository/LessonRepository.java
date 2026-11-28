package com.smartlearn.repository;

import com.smartlearn.model.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {
    java.util.Optional<Lesson> findByModuleAndTitle(com.smartlearn.model.Module module, String title);
}
