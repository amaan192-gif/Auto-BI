package com.autobi.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "user_quotas")
public class UserQuota {

    @Id
    @Column(name = "user_id")
    private String userId;

    @Column(name = "calls_remaining", nullable = false)
    private int callsRemaining = 50;

    @Column(name = "last_reset_date", nullable = false)
    private LocalDate lastResetDate = LocalDate.now();

    public UserQuota() {}

    public UserQuota(String userId, int callsRemaining) {
        this.userId = userId;
        this.callsRemaining = callsRemaining;
        this.lastResetDate = LocalDate.now();
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public int getCallsRemaining() {
        return callsRemaining;
    }

    public void setCallsRemaining(int callsRemaining) {
        this.callsRemaining = callsRemaining;
    }

    public LocalDate getLastResetDate() {
        return lastResetDate;
    }

    public void setLastResetDate(LocalDate lastResetDate) {
        this.lastResetDate = lastResetDate;
    }

    public boolean decrementQuota() {
        // Daily refresh check
        if (!LocalDate.now().equals(lastResetDate)) {
            this.callsRemaining = 50;
            this.lastResetDate = LocalDate.now();
        }

        if (this.callsRemaining > 0) {
            this.callsRemaining--;
            return true;
        }
        return false;
    }

    public void resetQuota() {
        this.callsRemaining = 50;
        this.lastResetDate = LocalDate.now();
    }
}
