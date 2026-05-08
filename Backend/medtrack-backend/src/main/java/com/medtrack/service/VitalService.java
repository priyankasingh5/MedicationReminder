package com.medtrack.service;

import com.medtrack.entity.User;
import com.medtrack.entity.Vital;
import com.medtrack.repository.UserRepository;
import com.medtrack.repository.VitalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@Transactional
public class VitalService {

    private final VitalRepository vitalRepository;
    private final UserRepository userRepository;

    public VitalService(VitalRepository vitalRepository,
                        UserRepository userRepository) {
        this.vitalRepository = vitalRepository;
        this.userRepository = userRepository;
    }

    // ✅ GET VITALS
    public List<Vital> getVitalsForUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return vitalRepository.findByUserOrderByDateDescTimeDesc(user);
    }

    // ✅ ADD VITAL
    public Vital addVital(Long userId, Vital v) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        v.setUser(user);

        if (v.getDate() == null || v.getDate().isEmpty()) {
            v.setDate(LocalDate.now().toString());
        }

        if (v.getTime() == null || v.getTime().isEmpty()) {
            v.setTime(LocalTime.now().toString().substring(0, 5));
        }

        return vitalRepository.save(v);
    }
}
