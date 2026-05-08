package com.medtrack.controller;

import com.medtrack.entity.UserSettings;
import com.medtrack.service.SettingsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/user/{userId}")
    public UserSettings getSettings(@PathVariable Long userId) {
        return settingsService.getSettings(userId);
    }

    @PutMapping("/user/{userId}")
    public UserSettings updateSettings(@PathVariable Long userId,
                                       @RequestBody UserSettings patch) {
        return settingsService.updateSettings(userId, patch);
    }

}
