package com.medtrack.service;

import com.medtrack.entity.Medication;
import com.medtrack.entity.MedicationHistory;
import com.medtrack.entity.RefillHistory;
import com.medtrack.entity.User;
import com.medtrack.repository.MedicationRepository;
import com.medtrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class MedicationService {

    private final MedicationRepository medicationRepository;
    private final UserRepository userRepository;

    public MedicationService(MedicationRepository medicationRepository,
            UserRepository userRepository) {
        this.medicationRepository = medicationRepository;
        this.userRepository = userRepository;
    }

    // ✅ GET MEDICATIONS
    public List<Medication> getMedicationsForUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return medicationRepository.findByUser(user);
    }

    // ✅ ADD MEDICATION
    public Medication addMedication(Long userId, Medication med) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        med.setUser(user);
        med.setCreatedAt(Instant.now());
        med.setLastResetDate(LocalDate.now());

        // ✅ DAILY STATUS SAFE SETUP
        if (med.getTimes() != null) {
            List<String> statusList = new ArrayList<>();
            for (int i = 0; i < med.getTimes().size(); i++) {
                statusList.add("Pending");
            }
            med.setDailyStatus(statusList);
        }

        // ✅ SAFE INIT
        if (med.getHistory() == null) {
            med.setHistory(new ArrayList<MedicationHistory>());
        }

        if (med.getRefillHistory() == null) {
            med.setRefillHistory(new ArrayList<RefillHistory>());
        }

        return medicationRepository.save(med);
    }

    // ✅ DELETE MEDICATION
    public void deleteMedication(Long medId) {
        medicationRepository.deleteById(medId);
    }

    // ✅ TOGGLE DOSE STATUS
    public Medication toggleDoseStatus(Long medId, int index, String source) {

        Medication med = medicationRepository.findById(medId)
                .orElseThrow(() -> new RuntimeException("Medication not found"));

        List<String> times = med.getTimes();
        List<String> status = med.getDailyStatus();

        if (times == null || status == null || index < 0 || index >= times.size()) {
            throw new RuntimeException("Invalid index");
        }

        String current = status.get(index);
        String next = "Taken".equals(current) ? "Pending" : "Taken";
        status.set(index, next);

        // ✅ SAFE HISTORY INIT
        if (med.getHistory() == null) {
            med.setHistory(new ArrayList<MedicationHistory>());
        }

        MedicationHistory history = new MedicationHistory();
        history.setMedication(med);
        history.setDate(LocalDate.now().toString());
        history.setTime(times.get(index));
        history.setStatus(next);
        history.setSource(source);
        history.setStatus("Missed");
        history.setSource("reminder-auto");

        med.getHistory().add(history);

        return medicationRepository.save(med);
    }

    // ✅ UPDATE STOCK / REFILL
    public Medication updateStock(Long medId, Integer newStock) {

        Medication med = medicationRepository.findById(medId)
                .orElseThrow(() -> new RuntimeException("Medication not found"));

        RefillHistory rh = new RefillHistory();
        rh.setMedication(med);
        rh.setDateTime(Instant.now());
        rh.setOldStock(med.getStock() == null ? 0 : med.getStock());
        rh.setNewStock(newStock);

        med.setStock(newStock);

        // ✅ SAFE REFILL HISTORY INIT
        if (med.getRefillHistory() == null) {
            med.setRefillHistory(new ArrayList<RefillHistory>());
        }

        med.getRefillHistory().add(rh);

        return medicationRepository.save(med);
    }
}