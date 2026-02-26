package com.staybook.staybook.dto;

import lombok.Data;

@Data
public class SendOTPRequest {
    private String email;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
