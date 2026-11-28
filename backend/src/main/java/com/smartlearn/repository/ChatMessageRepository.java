package com.smartlearn.repository;

import com.smartlearn.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByUserIdAndLessonIdOrderByTimestampAsc(Long userId, Long lessonId);

    @Modifying
    @Transactional
    @Query("DELETE FROM ChatMessage c WHERE c.lesson.id = :lessonId")
    void deleteByLessonId(Long lessonId);
}
