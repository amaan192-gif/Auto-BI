package com.autobi.controller;

import com.autobi.model.ChatMessage;
import com.autobi.model.ChatSession;
import com.autobi.repository.ChatMessageRepository;
import com.autobi.repository.ChatSessionRepository;
import com.autobi.service.QuotaService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/gateway")
public class AnalyticsGatewayController {

    @Value("${fastapi.service.url:http://127.0.0.1:8000}")
    private String fastApiUrl;

    private final QuotaService quotaService;
    private final ChatSessionRepository sessionRepository;
    private final ChatMessageRepository messageRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AnalyticsGatewayController(QuotaService quotaService,
                                      ChatSessionRepository sessionRepository,
                                      ChatMessageRepository messageRepository) {
        this.quotaService = quotaService;
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> proxyAndAnalyze(@RequestBody Map<String, Object> payload) {
        String userId = (String) payload.getOrDefault("userId", "anonymous");
        String sessionId = (String) payload.get("sessionId");

        // 1. Enforce Server-Side 50/50 Quota
        boolean allowed = quotaService.checkAndDecrementQuota(userId);
        if (!allowed) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "QUOTA_EXHAUSTED");
            error.put("message", "Daily quota of 50 API calls is exhausted. Please reset or upgrade.");
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(error);
        }

        // 2. Delegate to Python FastAPI Analytics & AI Service
        Map<?, ?> fastApiResponse;
        try {
            fastApiResponse = restTemplate.postForObject(fastApiUrl + "/api/analyze", payload, Map.class);
        } catch (HttpStatusCodeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "ANALYTICS_BAD_REQUEST");
            error.put("message", e.getResponseBodyAsString());
            return ResponseEntity.status(e.getStatusCode()).body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "ANALYTICS_SERVICE_ERROR");
            error.put("message", "Failed to communicate with Python analytics engine: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }

        // 3. Persist Messages if sessionId is provided (auto-create session in Supabase if not yet present)
        if (sessionId != null) {
            ChatSession session = sessionRepository.findById(sessionId).orElseGet(() -> {
                ChatSession newSession = new ChatSession(sessionId, userId, "Analysis Session", null);
                return sessionRepository.save(newSession);
            });

            String query = (String) payload.get("query");
            ChatMessage userMsg = new ChatMessage("user", query, null);
            userMsg.setSession(session);
            messageRepository.save(userMsg);

            if (fastApiResponse != null && fastApiResponse.containsKey("chartData")) {
                String chartJsonStr = null;
                try {
                    chartJsonStr = objectMapper.writeValueAsString(fastApiResponse.get("chartData"));
                } catch (Exception ex) {
                    chartJsonStr = null;
                }
                ChatMessage aiMsg = new ChatMessage("ai", (String) fastApiResponse.get("explanation"), chartJsonStr);
                aiMsg.setSession(session);
                messageRepository.save(aiMsg);
            }
        }

        // 4. Return enriched response with server-validated remaining quota
        Map<String, Object> enriched = new HashMap<>();
        if (fastApiResponse != null) {
            enriched.putAll((Map<? extends String, ?>) fastApiResponse);
        }
        enriched.put("remainingQuota", quotaService.getRemainingQuota(userId));

        return ResponseEntity.ok(enriched);
    }
}
