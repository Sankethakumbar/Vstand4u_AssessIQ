package com.vstand4u.assessiq.repository;

import com.vstand4u.assessiq.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    boolean existsByUserIdAndQuestionId(Long userId, Long questionId);
    void deleteByQuestionId(Long questionId);
    void deleteByQuestionAssessmentId(Long assessmentId);
    java.util.Optional<Submission> findFirstByUserIdAndQuestionIdOrderBySubmittedAtDesc(Long userId, Long questionId);
    java.util.List<Submission> findAllByUserIdAndQuestionIdOrderBySubmittedAtDesc(Long userId, Long questionId);
}