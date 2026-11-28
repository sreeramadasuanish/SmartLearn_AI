package com.smartlearn.repository;

import com.smartlearn.model.QuizAttempt;
import com.smartlearn.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUser(User user);

    @Modifying
    @Transactional
    @Query("DELETE FROM QuizAttempt q WHERE q.lesson.id = :lessonId")
    void deleteByLessonId(Long lessonId);
}
