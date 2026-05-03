package com.vstand4u.assessiq.repository;

import com.vstand4u.assessiq.model.Assessment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssessmentRepository extends JpaRepository<Assessment, Long> {
    List<Assessment> findByPublishedTrue();
}