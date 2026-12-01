package com.grandline.repository;

import com.grandline.model.TaskItem;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends MongoRepository<TaskItem, String> {
    List<TaskItem> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<TaskItem> findByIdAndUserId(String id, String userId);
    long countByUserIdAndStatus(String userId, String status);
}
