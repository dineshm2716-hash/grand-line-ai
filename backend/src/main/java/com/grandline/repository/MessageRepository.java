package com.grandline.repository;

import com.grandline.model.Message;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MessageRepository extends MongoRepository<Message, String> {
    List<Message> findByConversationIdAndUserIdOrderByCreatedAtAsc(String conversationId, String userId);
    void deleteByConversationIdAndUserId(String conversationId, String userId);
}
