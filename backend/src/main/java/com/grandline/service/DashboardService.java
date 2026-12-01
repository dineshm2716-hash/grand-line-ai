package com.grandline.service;

import com.grandline.dto.Dtos.*;
import com.grandline.repository.ConversationRepository;
import com.grandline.repository.StudyPlanRepository;
import com.grandline.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {
    private final ConversationRepository conversations;
    private final TaskRepository tasks;
    private final StudyPlanRepository studyRepo;
    private final StudyPlanService studyService;

    public DashboardService(ConversationRepository conversations, TaskRepository tasks,
                            StudyPlanRepository studyRepo, StudyPlanService studyService) {
        this.conversations = conversations;
        this.tasks = tasks;
        this.studyRepo = studyRepo;
        this.studyService = studyService;
    }

    public DashboardResponse build(String userId) {
        LocalDate today = LocalDate.now();
        List<TaskResponse> missions = tasks.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .filter(t -> !"COMPLETED".equals(t.getStatus()))
                .filter(t -> t.getDueDate() != null && !t.getDueDate().isAfter(today))
                .limit(6).map(TaskService::toDto).toList();

        List<StudySessionResponse> upcoming = studyRepo.findByUserIdOrderByDateAscStartTimeAsc(userId).stream()
                .filter(s -> !s.isCompleted() && !s.getDate().isBefore(today))
                .limit(5).map(StudyPlanService::toDto).toList();

        List<ConversationResponse> recent = conversations.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .limit(5).map(ConversationService::toDto).toList();

        return new DashboardResponse(
                conversations.countByUserId(userId),
                tasks.countByUserIdAndStatus(userId, "PENDING"),
                tasks.countByUserIdAndStatus(userId, "IN_PROGRESS"),
                tasks.countByUserIdAndStatus(userId, "COMPLETED"),
                studyService.progress(userId),
                missions, upcoming, recent);
    }
}
