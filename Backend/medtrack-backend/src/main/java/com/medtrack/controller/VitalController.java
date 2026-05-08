package com.medtrack.controller;

import com.medtrack.entity.Vital;
import com.medtrack.service.VitalService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vitals")
@CrossOrigin
public class VitalController {

    private final VitalService vitalService;

    public VitalController(VitalService vitalService) {
        this.vitalService = vitalService;
    }

    @GetMapping("/user/{userId}")
    public List<Vital> getVitals(@PathVariable Long userId) {
        return vitalService.getVitalsForUser(userId);
    }

    @PostMapping("/user/{userId}")
    public Vital addVital(@PathVariable Long userId,
                          @RequestBody Vital vital) {
        return vitalService.addVital(userId, vital);
    }
}
