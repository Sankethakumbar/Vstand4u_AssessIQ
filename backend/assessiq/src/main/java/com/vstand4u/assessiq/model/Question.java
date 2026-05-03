package com.vstand4u.assessiq.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonBackReference; // ✅ ADD THIS

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String starterCode;

    @Column(columnDefinition = "TEXT")
    private String correctAnswer;

    private String difficulty;

    @Column(columnDefinition = "TEXT")
    private String constraints;

    @Column(columnDefinition = "TEXT")
    private String sampleInput1;

    @Column(columnDefinition = "TEXT")
    private String sampleOutput1;

    @Column(columnDefinition = "TEXT")
    private String sampleInput2;

    @Column(columnDefinition = "TEXT")
    private String sampleOutput2;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @ManyToOne
    @JoinColumn(name = "assessment_id")
    private Assessment assessment;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "question", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private java.util.List<Submission> submissions;
}