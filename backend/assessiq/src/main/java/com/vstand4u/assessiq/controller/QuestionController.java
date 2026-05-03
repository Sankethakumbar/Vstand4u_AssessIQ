package com.vstand4u.assessiq.controller;

import com.vstand4u.assessiq.dto.QuestionRequest;
import com.vstand4u.assessiq.model.Assessment;
import com.vstand4u.assessiq.model.Question;
import com.vstand4u.assessiq.repository.AssessmentRepository;
import com.vstand4u.assessiq.repository.QuestionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@CrossOrigin(origins = "*")
public class QuestionController {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private com.vstand4u.assessiq.repository.SubmissionRepository submissionRepository;

    // ✅ ADD QUESTION TO ASSESSMENT
    @PostMapping
    @jakarta.transaction.Transactional
    public Question addQuestion(@RequestBody QuestionRequest request) {

        Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new RuntimeException("Assessment not found"));

        Question question = new Question();
        question.setTitle(request.getTitle());
        question.setDescription(request.getDescription());
        question.setStarterCode(request.getStarterCode());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setDifficulty(request.getDifficulty());
        question.setConstraints(request.getConstraints());
        question.setSampleInput1(request.getSampleInput1());
        question.setSampleOutput1(request.getSampleOutput1());
        question.setSampleInput2(request.getSampleInput2());
        question.setSampleOutput2(request.getSampleOutput2());
        question.setAssessment(assessment);

        return questionRepository.save(question);
    }

    // ✅ GET QUESTIONS BY ASSESSMENT
    @GetMapping("/{assessmentId}")
     public List<Question> getQuestions(@PathVariable Long assessmentId) {
        return questionRepository.findByAssessmentId(assessmentId);
    }

    // ✅ UPDATE QUESTION
    @PutMapping("/{id}")
    @jakarta.transaction.Transactional
    public Question updateQuestion(@PathVariable Long id, @RequestBody QuestionRequest request) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setTitle(request.getTitle());
        question.setDescription(request.getDescription());
        question.setStarterCode(request.getStarterCode());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setDifficulty(request.getDifficulty());
        question.setConstraints(request.getConstraints());
        question.setSampleInput1(request.getSampleInput1());
        question.setSampleOutput1(request.getSampleOutput1());
        question.setSampleInput2(request.getSampleInput2());
        question.setSampleOutput2(request.getSampleOutput2());

        return questionRepository.save(question);
    }

    // ✅ DELETE QUESTION
    @DeleteMapping("/{id}")
    @jakarta.transaction.Transactional
    public void deleteQuestion(@PathVariable Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        
        // 1. Manually delete submissions
        submissionRepository.deleteByQuestionId(id);
        
        // 2. Sever relationship
        if (question.getAssessment() != null) {
            question.getAssessment().getQuestions().remove(question);
        }
        
        // 3. Delete
        questionRepository.delete(question);
    }
}