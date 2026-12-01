package com.grandline.controller;

import com.grandline.dto.Dtos.*;
import com.grandline.service.AiToolsService;
import com.grandline.service.ConversationService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final ConversationService conversations;
    private final AiToolsService tools;

    public AiController(ConversationService conversations, AiToolsService tools) {
        this.conversations = conversations;
        this.tools = tools;
    }

    @PostMapping("/chat")
    public ChatResponse chat(Authentication auth, @Valid @RequestBody ChatRequest r) {
        return conversations.chat(auth.getName(), r);
    }

    @PostMapping("/email")
    public AiTextResponse email(@Valid @RequestBody EmailRequest r) {
        return new AiTextResponse(tools.email(r));
    }

    @PostMapping("/summarize")
    public AiTextResponse summarize(@Valid @RequestBody SummarizeRequest r) {
        return new AiTextResponse(tools.summarize(r));
    }

    @PostMapping("/code-helper")
    public AiTextResponse code(@Valid @RequestBody CodeRequest r) {
        return new AiTextResponse(tools.code(r));
    }

    /** Generates a timetable with Gemini and saves the sessions for the signed-in user. */
    @PostMapping("/study-plan")
    public List<StudySessionResponse> studyPlan(Authentication auth, @Valid @RequestBody StudyPlanAiRequest r) {
        return tools.generateStudyPlan(auth.getName(), r);
    }
}
