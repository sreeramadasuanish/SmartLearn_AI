package com.smartlearn.repository;

import com.smartlearn.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface SkillRepository extends JpaRepository<Skill, UUID> {
    Optional<Skill> findByUserIdAndModuleId(UUID userId, UUID moduleId);
}
