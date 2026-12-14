package com.autobi.service;

import com.autobi.model.UserQuota;
import com.autobi.repository.UserQuotaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuotaService {

    private final UserQuotaRepository quotaRepository;

    public QuotaService(UserQuotaRepository quotaRepository) {
        this.quotaRepository = quotaRepository;
    }

    @Transactional
    public int getRemainingQuota(String userId) {
        return quotaRepository.findById(userId)
                .map(UserQuota::getCallsRemaining)
                .orElse(50);
    }

    @Transactional
    public boolean checkAndDecrementQuota(String userId) {
        UserQuota quota = quotaRepository.findById(userId)
                .orElseGet(() -> new UserQuota(userId, 50));

        boolean success = quota.decrementQuota();
        if (success) {
            quotaRepository.save(quota);
        }
        return success;
    }

    @Transactional
    public void resetQuota(String userId) {
        UserQuota quota = quotaRepository.findById(userId)
                .orElseGet(() -> new UserQuota(userId, 50));
        quota.resetQuota();
        quotaRepository.save(quota);
    }
}
