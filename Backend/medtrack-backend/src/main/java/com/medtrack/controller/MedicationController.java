package com.medtrack.controller;

import com.medtrack.entity.Medication;
import com.medtrack.service.MedicationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medications")
@CrossOrigin
public class MedicationController {

    private final MedicationService medicationService;

    public MedicationController(MedicationService medicationService) {
        this.medicationService = medicationService;
    }

    @GetMapping("/user/{userId}")
    public List<Medication> getMedications(@PathVariable Long userId) {
        return medicationService.getMedicationsForUser(userId);
    }

    @PostMapping("/user/{userId}")
    public Medication addMedication(@PathVariable Long userId,
                                    @RequestBody Medication medication) {
        return medicationService.addMedication(userId, medication);
    }

    @DeleteMapping("/{id}")
    public void deleteMedication(@PathVariable Long id) {
        medicationService.deleteMedication(id);
    }

    @PostMapping("/{id}/toggle/{index}")
    public Medication toggleDoseStatus(@PathVariable Long id,
                                       @PathVariable int index,
                                       @RequestParam(defaultValue = "manual-toggle") String source) {
        return medicationService.toggleDoseStatus(id, index, source);
    }

    @PostMapping("/{id}/stock")
    public Medication updateStock(@PathVariable Long id,
                                  @RequestParam Integer newStock) {
        return medicationService.updateStock(id, newStock);
    }
}
