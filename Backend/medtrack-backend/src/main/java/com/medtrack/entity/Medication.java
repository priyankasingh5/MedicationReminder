package com.medtrack.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;


@Entity
@Table(name = "medications")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Medication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // User mapping
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private String name;        // Paracetamol
    private String dosage;      // 500mg
    private String formType;    // Tablet / Syrup
    private String frequency;   // "1 time/day"

    // times list
    @ElementCollection
    @CollectionTable(name = "med_times", joinColumns = @JoinColumn(name = "med_id"))
    @Column(name = "time_value")
    private List<String> times = new ArrayList<>();

    // daily status list
    @ElementCollection
    @CollectionTable(name = "med_daily_status", joinColumns = @JoinColumn(name = "med_id"))
    @Column(name = "status_value")
    private List<String> dailyStatus = new ArrayList<>();

    private LocalDate startDate;
    private LocalDate endDate;

    private String beforeAfterFood; // Before food / After food
    private String repeatPattern;   // Daily / Weekly / Monthly

    @Column(nullable = true)
    private Integer stock;

    @Column(nullable = true)
    private Integer refillAt;


    @Column(length = 1000)
    private String notes;

    private LocalDate lastResetDate;
    private Instant createdAt;

    @OneToMany(mappedBy = "medication", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MedicationHistory> history = new ArrayList<>();

    @OneToMany(mappedBy = "medication", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RefillHistory> refillHistory = new ArrayList<>();

    // ===== CONSTRUCTORS =====
    public Medication() {
    }

    // (chaaho to all-args constructor bhi bana sakte ho, abhi zaroori nahi)

    // ===== GETTERS & SETTERS =====

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    // ✅ yahi method MedicationService me use ho raha hai
    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public String getFormType() {
        return formType;
    }

    public void setFormType(String formType) {
        this.formType = formType;
    }

    public String getFrequency() {
        return frequency;
    }

    public void setFrequency(String frequency) {
        this.frequency = frequency;
    }

    // ✅ times
    public List<String> getTimes() {
        return times;
    }

    public void setTimes(List<String> times) {
        this.times = times;
    }

    // ✅ dailyStatus
    public List<String> getDailyStatus() {
        return dailyStatus;
    }

    public void setDailyStatus(List<String> dailyStatus) {
        this.dailyStatus = dailyStatus;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getBeforeAfterFood() {
        return beforeAfterFood;
    }

    public void setBeforeAfterFood(String beforeAfterFood) {
        this.beforeAfterFood = beforeAfterFood;
    }

    public String getRepeatPattern() {
        return repeatPattern;
    }

    public void setRepeatPattern(String repeatPattern) {
        this.repeatPattern = repeatPattern;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Integer getRefillAt() {
        return refillAt;
    }

    public void setRefillAt(Integer refillAt) {
        this.refillAt = refillAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDate getLastResetDate() {
        return lastResetDate;
    }

    // ✅ yahi method MedicationService me use ho raha hai
    public void setLastResetDate(LocalDate lastResetDate) {
        this.lastResetDate = lastResetDate;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    // ✅ yahi method MedicationService me use ho raha hai
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    // ✅ history list
    public List<MedicationHistory> getHistory() {
        return history;
    }

    public void setHistory(List<MedicationHistory> history) {
        this.history = history;
    }

    // ✅ refillHistory list
    public List<RefillHistory> getRefillHistory() {
        return refillHistory;
    }

    public void setRefillHistory(List<RefillHistory> refillHistory) {
        this.refillHistory = refillHistory;
    }
}
