package com.medtrack.controller;

import com.medtrack.dto.LoginRequest;
import com.medtrack.dto.RegisterRequest;
import com.medtrack.entity.User;
import com.medtrack.entity.UserSettings;
import com.medtrack.service.SettingsService;
import com.medtrack.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserService userService;
    private final SettingsService settingsService;   // ✅ ADD THIS

    public AuthController(UserService userService,
                          SettingsService settingsService) {   // ✅ ADD THIS
        this.userService = userService;
        this.settingsService = settingsService;
    }

    // ✅ REGISTER (NEW USER)
    @PostMapping("/register")
    public User register(@RequestBody @Valid RegisterRequest request) {
        return userService.register(request);
    }

    // ✅ LOGIN (EMAIL + PASSWORD)
    @PostMapping("/login")
    public User login(@RequestBody @Valid LoginRequest request) {
        return userService.login(request);   // ✅ ONLY LOGIN, NO AUTO REGISTER
    }

    // ✅ GET USER SETTINGS
    @GetMapping("/settings/{userId}")
    public UserSettings getSettings(@PathVariable Long userId) {
        return settingsService.getSettings(userId);  // ✅ NOW THIS IS 100% VALID
    }
}
