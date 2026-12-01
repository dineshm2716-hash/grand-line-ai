package com.grandline.controller;

import com.grandline.dto.Dtos.*;
import com.grandline.service.ConversationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {
    private final ConversationService service;

    public ConversationController(ConversationService service) {
        this.service = service;
    }

    @GetMapping
    public List<ConversationResponse> list(Authentication auth, @RequestParam(required = false) String q) {
        return service.list(auth.getName(), q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ConversationResponse create(Authentication auth) {
        return service.create(auth.getName());
    }

    @GetMapping("/{id}")
    public ConversationDetail get(Authentication auth, @PathVariable String id) {
        return service.get(auth.getName(), id);
    }

    @PutMapping("/{id}")
    public ConversationResponse rename(Authentication auth, @PathVariable String id, @Valid @RequestBody RenameRequest r) {
        return service.rename(auth.getName(), id, r.title());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable String id) {
        service.delete(auth.getName(), id);
    }
}
