package com.grandline.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** All request/response DTOs. Identity is never taken from a DTO: it comes from the JWT. */
public final class Dtos {
    private Dtos() {}

    // ---------- Auth ----------
    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 80) String fullName,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 8, max = 100) String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 100) String password) {}

    public record AuthResponse(String token, UserResponse user) {}

    public record MessageResponse(String message) {}

    // ---------- User ----------
    public record UserResponse(String id, String fullName, String email, String profileImage, String theme,
                               boolean notifyTaskReminders, boolean notifyStudyReminders, Instant createdAt) {}

    public record UpdateProfileRequest(
            @Size(min = 2, max = 80) String fullName,
            @Size(max = 400_000) String profileImage,
            @Pattern(regexp = "dark|light") String theme,
            Boolean notifyTaskReminders,
            Boolean notifyStudyReminders) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 100) String newPassword) {}

    // ---------- Conversations ----------
    public record ConversationResponse(String id, String title, Instant createdAt, Instant updatedAt) {}

    public record MessageDto(String id, String role, String content, Instant createdAt) {}

    public record RenameRequest(@NotBlank @Size(max = 120) String title) {}

    public record ConversationDetail(ConversationResponse conversation, List<MessageDto> messages) {}

    // ---------- AI ----------
    public record ChatRequest(String conversationId, @NotBlank @Size(max = 8000) String message,
                              Boolean regenerate) {}

    public record ChatResponse(ConversationResponse conversation, MessageDto userMessage, MessageDto reply) {}

    public record EmailRequest(
            @Size(max = 160) String recipient,
            @Size(max = 200) String subject,
            @NotBlank @Size(max = 1000) String purpose,
            @Size(max = 2000) String keyPoints,
            @NotBlank @Pattern(regexp = "formal|friendly|professional|persuasive|apologetic|concise") String tone,
            @NotBlank @Pattern(regexp = "generate|rewrite|improve") String mode,
            @Size(max = 8000) String existingDraft) {}

    public record SummarizeRequest(
            @NotBlank @Size(max = 30000) String text,
            @NotBlank @Pattern(regexp = "short|medium|detailed|bullets|keypoints|simple") String mode) {}

    public record StudyPlanAiRequest(
            @NotBlank @Size(max = 1000) String subjects,
            @NotNull LocalDate startDate,
            @Min(1) @Max(60) int days,
            @Min(15) @Max(600) int minutesPerDay,
            @Size(max = 500) String goals) {}

    public record CodeRequest(
            @NotBlank @Pattern(regexp = "Java|Python|JavaScript|SQL|HTML|CSS") String language,
            @NotBlank @Pattern(regexp = "explain|debug|generate|optimize|convert|tests") String action,
            @NotBlank @Size(max = 20000) String input,
            @Pattern(regexp = "Java|Python|JavaScript|SQL|HTML|CSS") String targetLanguage) {}

    public record AiTextResponse(String result) {}

    // ---------- Tasks ----------
    public record TaskRequest(
            @NotBlank @Size(max = 160) String title,
            @Size(max = 2000) String description,
            @Pattern(regexp = "LOW|MEDIUM|HIGH") String priority,
            @Pattern(regexp = "PENDING|IN_PROGRESS|COMPLETED") String status,
            LocalDate dueDate) {}

    public record TaskResponse(String id, String title, String description, String priority, String status,
                               LocalDate dueDate, Instant createdAt, Instant completedAt) {}

    // ---------- Study plans ----------
    public record StudySessionRequest(
            @NotBlank @Size(max = 120) String subject,
            @Size(max = 200) String topic,
            @NotNull LocalDate date,
            @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$") String startTime,
            @Min(5) @Max(720) int durationMinutes,
            Boolean completed,
            @Size(max = 1000) String notes) {}

    public record StudySessionResponse(String id, String subject, String topic, LocalDate date, String startTime,
                                       int durationMinutes, boolean completed, String notes) {}

    public record StudyProgress(long total, long completed, int percent) {}

    // ---------- Dashboard ----------
    public record DashboardResponse(
            long totalConversations, long pendingTasks, long inProgressTasks, long completedTasks,
            StudyProgress studyProgress,
            List<TaskResponse> todaysMissions,
            List<StudySessionResponse> upcomingSessions,
            List<ConversationResponse> recentConversations) {}
}
