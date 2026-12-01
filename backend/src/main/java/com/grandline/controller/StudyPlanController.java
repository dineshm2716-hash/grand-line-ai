package com.grandline.controller;

import com.grandline.dto.Dtos.*;
import com.grandline.service.StudyPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/study-plans")
public class StudyPlanController {
    private final StudyPlanService service;

    public StudyPlanController(StudyPlanService service) {
        this.service = service;
    }

    @GetMapping
    public List<StudySessionResponse> list(Authentication auth) {
        return service.list(auth.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudySessionResponse create(Authentication auth, @Valid @RequestBody StudySessionRequest r) {
        return service.create(auth.getName(), r);
    }

    @PutMapping("/{id}")
    public StudySessionResponse update(Authentication auth, @PathVariable String id,
                                       @Valid @RequestBody StudySessionRequest r) {
        return service.update(auth.getName(), id, r);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable String id) {
        service.delete(auth.getName(), id);
    }
}
