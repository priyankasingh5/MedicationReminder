package com.medtrack.service;

import com.medtrack.entity.User;
import com.medtrack.entity.UserSettings;
import com.medtrack.repository.UserRepository;
import com.medtrack.repository.UserSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SettingsService {

    private final UserSettingsRepository settingsRepository;
    private final UserRepository userRepository;

    public SettingsService(UserSettingsRepository settingsRepository,
                           UserRepository userRepository) {
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    // ✅ GET or CREATE DEFAULT SETTINGS
    public UserSettings getSettings(Long userId) {

        // 1) user nikalo
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2) pehle se setting hai to wahi return
        UserSettings existing = settingsRepository.findByUser(user).orElse(null);
        if (existing != null) {
            return existing;
        }

        // 3) nahi hai to default bana ke save + return
        UserSettings s = new UserSettings();
        s.setUser(user);
        s.setNotificationsOn(true);
        s.setTheme("dark");
        s.setSnoozeMinutes(10);
        s.setLanguage("en");

        return settingsRepository.save(s);
    }

    // ✅ UPDATE SETTINGS
    public UserSettings updateSettings(Long userId, UserSettings patch) {

        // Pehle ensure karo settings exist (ya default create ho jaye)
        UserSettings settings = getSettings(userId);

        // notificationsOn boolean hai -> direct override
        settings.setNotificationsOn(patch.isNotificationsOn());

        // theme, language, snoozeMinutes agar bheje gaye hon to update
        if (patch.getTheme() != null) {
            settings.setTheme(patch.getTheme());
        }

        if (patch.getLanguage() != null) {
            settings.setLanguage(patch.getLanguage());
        }

        if (patch.getSnoozeMinutes() > 0) {
            settings.setSnoozeMinutes(patch.getSnoozeMinutes());
        }

        return settingsRepository.save(settings);
    }
}
