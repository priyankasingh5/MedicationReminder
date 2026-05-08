package com.medtrack.repository;

import com.medtrack.entity.User;
import com.medtrack.entity.UserSettings;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSettingsRepository extends JpaRepository<UserSettings, Long> {

    Optional<UserSettings> findByUser(User user);   // ✅ IMPORTANT

}
