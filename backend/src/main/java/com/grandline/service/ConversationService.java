package com.grandline.service;

import com.grandline.dto.Dtos.*;
import com.grandline.exception.ApiException;
import com.grandline.model.Conversation;
import com.grandline.model.Message;
import com.grandline.repository.ConversationRepository;
import com.grandline.repository.MessageRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class ConversationService {
    private static final String SYSTEM = "You are GRAND LINE AI, a helpful, accurate personal assistant with a light "
            + "nautical flavour. Keep the flavour subtle and never at the cost of clarity. Use Markdown, and fenced "
            + "code blocks with a language tag for code. Be concise unless the user asks for depth.";

    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final GeminiService gemini;

    public ConversationService(ConversationRepository conversations, MessageRepository messages, GeminiService gemini) {
        this.conversations = conversations;
        this.messages = messages;
        this.gemini = gemini;
    }

    static ConversationResponse toDto(Conversation c) {
        return new ConversationResponse(c.getId(), c.getTitle(), c.getCreatedAt(), c.getUpdatedAt());
    }

    static MessageDto toDto(Message m) {
        return new MessageDto(m.getId(), m.getRole(), m.getContent(), m.getCreatedAt());
    }

    public List<ConversationResponse> list(String userId, String query) {
        String q = query == null ? "" : query.trim().toLowerCase();
        return conversations.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .filter(c -> q.isEmpty() || c.getTitle().toLowerCase().contains(q))
                .map(ConversationService::toDto).toList();
    }

    public ConversationDetail get(String userId, String id) {
        Conversation c = owned(userId, id);
        List<MessageDto> msgs = messages.findByConversationIdAndUserIdOrderByCreatedAtAsc(id, userId)
                .stream().map(ConversationService::toDto).toList();
        return new ConversationDetail(toDto(c), msgs);
    }

    public ConversationResponse create(String userId) {
        Conversation c = new Conversation();
        c.setUserId(userId);
        return toDto(conversations.save(c));
    }

    public ConversationResponse rename(String userId, String id, String title) {
        Conversation c = owned(userId, id);
        c.setTitle(title.trim());
        c.setUpdatedAt(Instant.now());
        return toDto(conversations.save(c));
    }

    public void delete(String userId, String id) {
        owned(userId, id);
        messages.deleteByConversationIdAndUserId(id, userId);
        conversations.deleteById(id);
    }

    public ChatResponse chat(String userId, ChatRequest req) {
        Conversation c;
        boolean first = false;
        if (req.conversationId() == null || req.conversationId().isBlank()) {
            c = new Conversation();
            c.setUserId(userId);
            c = conversations.save(c);
            first = true;
        } else {
            c = owned(userId, req.conversationId());
        }

        List<Message> history = new ArrayList<>(
                messages.findByConversationIdAndUserIdOrderByCreatedAtAsc(c.getId(), userId));

        Message userMsg = null;
        if (Boolean.TRUE.equals(req.regenerate())) {
            // Drop the last model reply and answer the last user message again.
            if (!history.isEmpty() && "model".equals(history.get(history.size() - 1).getRole())) {
                messages.deleteById(history.remove(history.size() - 1).getId());
            }
            if (history.isEmpty()) throw ApiException.badRequest("Nothing to regenerate.");
        } else {
            userMsg = new Message();
            userMsg.setConversationId(c.getId());
            userMsg.setUserId(userId);
            userMsg.setRole("user");
            userMsg.setContent(req.message().trim());
            userMsg = messages.save(userMsg);
            history.add(userMsg);
        }

        // Keep the context window bounded (last 30 turns).
        int from = Math.max(0, history.size() - 30);
        List<GeminiService.Turn> turns = history.subList(from, history.size()).stream()
                .map(m -> new GeminiService.Turn(m.getRole(), m.getContent())).toList();

        String answer;
        try {
            answer = gemini.generate(SYSTEM, turns);
        } catch (RuntimeException e) {
            // Do not leave an empty brand-new conversation behind if the very first call failed.
            if (first && userMsg != null) {
                messages.deleteById(userMsg.getId());
                conversations.deleteById(c.getId());
            }
            throw e;
        }

        Message reply = new Message();
        reply.setConversationId(c.getId());
        reply.setUserId(userId);
        reply.setRole("model");
        reply.setContent(answer);
        reply = messages.save(reply);

        if (first || "New voyage".equals(c.getTitle())) {
            String firstText = history.get(0).getContent().replaceAll("\\s+", " ").trim();
            c.setTitle(firstText.length() > 48 ? firstText.substring(0, 48) + "…" : firstText);
        }
        c.setUpdatedAt(Instant.now());
        c = conversations.save(c);

        return new ChatResponse(toDto(c), userMsg == null ? null : toDto(userMsg), toDto(reply));
    }

    private Conversation owned(String userId, String id) {
        return conversations.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Conversation"));
    }
}
