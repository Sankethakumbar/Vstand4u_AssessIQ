package com.vstand4u.assessiq.controller;

import com.vstand4u.assessiq.model.Assessment;
import com.vstand4u.assessiq.repository.AssessmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assessments")
@CrossOrigin(origins = "*")
public class AssessmentController {

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private com.vstand4u.assessiq.repository.SubmissionRepository submissionRepository;

    // ✅ CREATE assessment
    @PostMapping
    public Assessment createAssessment(@RequestBody Assessment assessment) {
        return assessmentRepository.save(assessment);
    }

    // ✅ GET all assessments (including drafts - for admin)
    @GetMapping
    public List<Assessment> getAllAssessments() {
        return assessmentRepository.findAll();
    }

    // ✅ GET only published assessments (for users)
    @GetMapping("/published")
    public List<Assessment> getPublishedAssessments() {
        return assessmentRepository.findByPublishedTrue();
    }

    // ✅ PUBLISH assessment
    @PutMapping("/publish/{id}")
    public Assessment publishAssessment(@PathVariable Long id) {
        Assessment assessment = assessmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Assessment not found"));

        assessment.setPublished(true);
        return assessmentRepository.save(assessment);
    }

    // ✅ UPDATE assessment details
    @PutMapping("/{id}")
    public Assessment updateAssessment(@PathVariable Long id, @RequestBody Assessment request) {
        Assessment assessment = assessmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Assessment not found"));

        assessment.setTitle(request.getTitle());
        assessment.setSubject(request.getSubject());
        return assessmentRepository.save(assessment);
    }

    // ✅ DELETE assessment
    @DeleteMapping("/{id}")
    @jakarta.transaction.Transactional
    public void deleteAssessment(@PathVariable Long id) {
        Assessment assessment = assessmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Assessment not found"));

        // 1. Manually delete all submissions for all questions in this assessment
        submissionRepository.deleteByQuestionAssessmentId(id);
        
        // 2. Delete the assessment
        assessmentRepository.delete(assessment);
    }
}