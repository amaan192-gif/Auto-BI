package com.autobi.controller;

import com.autobi.model.ChatMessage;
import com.autobi.model.ChatSession;
import com.autobi.repository.ChatMessageRepository;
import com.autobi.repository.ChatSessionRepository;
import com.autobi.service.QuotaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ChatController {

    private final ChatSessionRepository sessionRepository;
    private final ChatMessageRepository messageRepository;
    private final QuotaService quotaService;

    public ChatController(ChatSessionRepository sessionRepository,
                          ChatMessageRepository messageRepository,
                          QuotaService quotaService) {
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
        this.quotaService = quotaService;
    }

    @GetMapping("/chats")
    public ResponseEntity<List<ChatSession>> getUserChats(@RequestParam String userId) {
        List<ChatSession> chats = sessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(chats);
    }

    @PostMapping("/chats")
    public ResponseEntity<ChatSession> saveChatSession(@RequestBody ChatSession session) {
        ChatSession saved = sessionRepository.save(session);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/chats/{id}")
    public ResponseEntity<Void> deleteChatSession(@PathVariable String id, @RequestParam String userId) {
        sessionRepository.findById(id).ifPresent(session -> {
            if (session.getUserId().equals(userId)) {
                sessionRepository.delete(session);
            }
        });
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/quota")
    public ResponseEntity<Map<String, Object>> getQuota(@RequestParam String userId) {
        int remaining = quotaService.getRemainingQuota(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("callsRemaining", remaining);
        response.put("maxCalls", 50);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/quota/reset")
    public ResponseEntity<Map<String, Object>> resetQuota(@RequestParam String userId) {
        quotaService.resetQuota(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("callsRemaining", 50);
        response.put("message", "Quota successfully reset to 50");
        return ResponseEntity.ok(response);
    }
}
