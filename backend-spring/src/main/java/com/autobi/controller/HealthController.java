package com.autobi.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @Value("${fastapi.service.url:http://127.0.0.1:8000}")
    private String fastApiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> checkHealth() {
        Map<String, Object> status = new HashMap<>();
        status.put("service", "AutoBI Spring Boot Enterprise Gateway");
        status.put("status", "UP");
        status.put("timestamp", Instant.now().toString());

        // Check connection to Python FastAPI Analytics Engine
        try {
            Map<?, ?> fastApiHealth = restTemplate.getForObject(fastApiUrl + "/health", Map.class);
            status.put("fastapi_service", "CONNECTED");
            status.put("fastapi_details", fastApiHealth);
        } catch (Exception e) {
            status.put("fastapi_service", "UNREACHABLE (" + e.getMessage() + ")");
        }

        return ResponseEntity.ok(status);
    }
}
