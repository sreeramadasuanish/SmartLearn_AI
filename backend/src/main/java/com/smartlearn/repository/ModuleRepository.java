package com.smartlearn.repository;

import com.smartlearn.model.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, Long> {
    List<Module> findByCourseId(Long courseId);

    java.util.Optional<Module> findByCourseAndTitle(com.smartlearn.model.Course course, String title);
}
