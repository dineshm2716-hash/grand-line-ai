package com.grandline.service;

import com.grandline.dto.Dtos.*;
import com.grandline.exception.ApiException;
import com.grandline.model.TaskItem;
import com.grandline.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository tasks;

    public TaskService(TaskRepository tasks) {
        this.tasks = tasks;
    }

    static TaskResponse toDto(TaskItem t) {
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getPriority(), t.getStatus(),
                t.getDueDate(), t.getCreatedAt(), t.getCompletedAt());
    }

    public List<TaskResponse> list(String userId) {
        return tasks.findByUserIdOrderByCreatedAtDesc(userId).stream().map(TaskService::toDto).toList();
    }

    public TaskResponse create(String userId, TaskRequest r) {
        TaskItem t = new TaskItem();
        t.setUserId(userId);
        apply(t, r);
        return toDto(tasks.save(t));
    }

    public TaskResponse update(String userId, String id, TaskRequest r) {
        TaskItem t = tasks.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Mission"));
        apply(t, r);
        return toDto(tasks.save(t));
    }

    public void delete(String userId, String id) {
        TaskItem t = tasks.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Mission"));
        tasks.delete(t);
    }

    private void apply(TaskItem t, TaskRequest r) {
        t.setTitle(r.title().trim());
        t.setDescription(r.description());
        t.setDueDate(r.dueDate());
        if (r.priority() != null) t.setPriority(r.priority());
        if (r.status() != null) {
            t.setStatus(r.status());
            t.setCompletedAt("COMPLETED".equals(r.status()) ? (t.getCompletedAt() != null ? t.getCompletedAt() : Instant.now()) : null);
        }
    }
}
