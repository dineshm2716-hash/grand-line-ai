package com.grandline.service;

import com.grandline.dto.Dtos.*;
import com.grandline.exception.ApiException;
import com.grandline.model.StudyPlan;
import com.grandline.repository.StudyPlanRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudyPlanService {
    private final StudyPlanRepository repo;

    public StudyPlanService(StudyPlanRepository repo) {
        this.repo = repo;
    }

    static StudySessionResponse toDto(StudyPlan s) {
        return new StudySessionResponse(s.getId(), s.getSubject(), s.getTopic(), s.getDate(), s.getStartTime(),
                s.getDurationMinutes(), s.isCompleted(), s.getNotes());
    }

    public List<StudySessionResponse> list(String userId) {
        return repo.findByUserIdOrderByDateAscStartTimeAsc(userId).stream().map(StudyPlanService::toDto).toList();
    }

    public StudySessionResponse create(String userId, StudySessionRequest r) {
        StudyPlan s = new StudyPlan();
        s.setUserId(userId);
        apply(s, r);
        return toDto(repo.save(s));
    }

    public StudySessionResponse update(String userId, String id, StudySessionRequest r) {
        StudyPlan s = repo.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Study session"));
        apply(s, r);
        return toDto(repo.save(s));
    }

    public void delete(String userId, String id) {
        repo.delete(repo.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Study session")));
    }

    public StudyProgress progress(String userId) {
        long total = repo.countByUserId(userId);
        long done = repo.countByUserIdAndCompleted(userId, true);
        return new StudyProgress(total, done, total == 0 ? 0 : (int) Math.round(done * 100.0 / total));
    }

    private void apply(StudyPlan s, StudySessionRequest r) {
        s.setSubject(r.subject().trim());
        s.setTopic(r.topic());
        s.setDate(r.date());
        s.setStartTime(r.startTime());
        s.setDurationMinutes(r.durationMinutes());
        s.setNotes(r.notes());
        if (r.completed() != null) s.setCompleted(r.completed());
    }
}
