package com.medtrack.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String password;   // ✅ SIMPLE PLAIN PASSWORD

    public LoginRequest() {
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {          // ✅ getPassword yahi se aayega
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
