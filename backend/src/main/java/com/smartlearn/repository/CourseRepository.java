package com.smartlearn.repository;

import com.smartlearn.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    java.util.Optional<Course> findByTitle(String title);
}
