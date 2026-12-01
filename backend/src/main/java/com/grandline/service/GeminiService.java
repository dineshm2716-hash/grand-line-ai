package com.grandline.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import com.fasterxml.jackson.databind.JsonNode;
import com.grandline.exception.ApiException;

/** The only class that talks to Gemini. The API key never leaves the server. */
@Service
public class GeminiService {
    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);

    public record Turn(String role, String text) {} // role: "user" | "model"

    private final RestClient client;
    private final String apiKey;
    private final String model;

    public GeminiService(@Value("${app.gemini.api-key:}") String apiKey,
                         @Value("${app.gemini.model}") String model) {
        this.apiKey = apiKey;
        this.model = model;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(60_000);
        this.client = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .requestFactory(factory)
                .build();
    }

    /** Calls Gemini, retrying up to 3 times when Google says it is busy (HTTP 503). */
    public String generate(String systemInstruction, List<Turn> turns) {
        for (int attempt = 1; ; attempt++) {
            try {
                return generateOnce(systemInstruction, turns);
            } catch (ApiException e) {
                boolean busy = e.getMessage() != null && e.getMessage().contains("unavailable");
                if (!busy || attempt >= 3) throw e;
                log.info("Gemini busy, retrying (attempt {})", attempt + 1);
                try {
                    Thread.sleep(1500L * attempt);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw e;
                }
            }
        }
    }

    private String generateOnce(String systemInstruction, List<Turn> turns) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The AI is not configured yet. Set GEMINI_API_KEY on the backend.");
        }
        List<Map<String, Object>> contents = new ArrayList<>();
        for (Turn t : turns) {
            contents.add(Map.of("role", t.role(), "parts", List.of(Map.of("text", t.text()))));
        }
        Map<String, Object> body = new java.util.HashMap<>();
        body.put("contents", contents);
        if (systemInstruction != null && !systemInstruction.isBlank()) {
            body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))));
        }
        try {
            JsonNode res = client.post()
                    .uri("/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode parts = res == null ? null : res.path("candidates").path(0).path("content").path("parts");
            if (parts == null || !parts.isArray() || parts.isEmpty()) {
                String reason = res == null ? "" : res.path("promptFeedback").path("blockReason").asText("");
                throw new ApiException(HttpStatus.BAD_GATEWAY,
                        reason.isEmpty() ? "The AI returned an empty answer. Try rephrasing."
                                : "The AI declined this request (" + reason + ").");
            }
            StringBuilder sb = new StringBuilder();
            parts.forEach(p -> sb.append(p.path("text").asText("")));
            return sb.toString().trim();
        } catch (RestClientResponseException e) {
            log.warn("Gemini HTTP {}: {}", e.getStatusCode().value(), e.getResponseBodyAsString());
            int code = e.getStatusCode().value();
            if (code == 429) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI rate limit reached. Wait a moment and retry.");
            if (code == 400 || code == 403) throw new ApiException(HttpStatus.BAD_GATEWAY, "The AI rejected the request. Check GEMINI_API_KEY and model name.");
            throw new ApiException(HttpStatus.BAD_GATEWAY, "The AI service is unavailable right now.");
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.warn("Gemini call failed", e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not reach the AI service.");
        }
    }

    public String generate(String systemInstruction, String userPrompt) {
        return generate(systemInstruction, List.of(new Turn("user", userPrompt)));
    }
}