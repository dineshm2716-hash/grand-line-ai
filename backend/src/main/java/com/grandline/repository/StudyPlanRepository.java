package com.grandline.repository;

import com.grandline.model.StudyPlan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface StudyPlanRepository extends MongoRepository<StudyPlan, String> {
    List<StudyPlan> findByUserIdOrderByDateAscStartTimeAsc(String userId);
    Optional<StudyPlan> findByIdAndUserId(String id, String userId);
    long countByUserId(String userId);
    long countByUserIdAndCompleted(String userId, boolean completed);
}
