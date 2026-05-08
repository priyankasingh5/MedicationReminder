package com.medtrack.service;

import com.medtrack.dto.LoginRequest;
import com.medtrack.dto.RegisterRequest;
import com.medtrack.entity.User;
import com.medtrack.entity.UserSettings;
import com.medtrack.repository.UserRepository;
import com.medtrack.repository.UserSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;

    public UserService(UserRepository userRepository,
                       UserSettingsRepository settingsRepository) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
    }

    // ✅ REGISTER
    public User register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword()); // ✅ SIMPLE PASSWORD
        user.setAge(request.getAge());
        user.setGender(request.getGender());
        user.setConditions(request.getConditions());
        user.setDoctorName(request.getDoctorName());
        user.setDoctorPhone(request.getDoctorPhone());
        user.setEmergencyName(request.getEmergencyName());
        user.setEmergencyPhone(request.getEmergencyPhone());
        user.setNotes(request.getNotes());
        user.setCreatedAt(Instant.now());

        User savedUser = userRepository.save(user);

        // ✅ DEFAULT SETTINGS AUTO CREATE
        UserSettings settings = new UserSettings();
        settings.setUser(savedUser);
        settings.setNotificationsOn(true);
        settings.setTheme("dark");
        settings.setSnoozeMinutes(10);
        settings.setLanguage("en");

        settingsRepository.save(settings);

        return savedUser;
    }

    // ✅ LOGIN
    public User login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid Email"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Invalid Password");
        }

        return user;
    }

    // ✅ GET USER
    public User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User updateProfile(Long userId, User updated) {

        User existing = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        existing.setName(updated.getName());
        existing.setAge(updated.getAge());
        existing.setGender(updated.getGender());
        existing.setConditions(updated.getConditions());
        existing.setDoctorName(updated.getDoctorName());
        existing.setDoctorPhone(updated.getDoctorPhone());
        existing.setEmergencyName(updated.getEmergencyName());
        existing.setEmergencyPhone(updated.getEmergencyPhone());
        existing.setNotes(updated.getNotes());

        return userRepository.save(existing);
    }

    
    
    
    
    
}
