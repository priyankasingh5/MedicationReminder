package com.medtrack.repository;

import com.medtrack.entity.Medication;
import com.medtrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicationRepository extends JpaRepository<Medication, Long> {

    // ✅ YAHI SE findByUser KA ERROR FIX HOTA HAI
    List<Medication> findByUser(User user);
}
