package com.medtrack.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "refill_history")
public class RefillHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "med_id")
    private Medication medication;

    private Instant dateTime;
    private Integer oldStock;
    private Integer newStock;

    public RefillHistory() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Medication getMedication() { return medication; }
    public void setMedication(Medication medication) { this.medication = medication; }

    public Instant getDateTime() { return dateTime; }
    public void setDateTime(Instant dateTime) { this.dateTime = dateTime; }

    public Integer getOldStock() { return oldStock; }
    public void setOldStock(Integer oldStock) { this.oldStock = oldStock; }

    public Integer getNewStock() { return newStock; }
    public void setNewStock(Integer newStock) { this.newStock = newStock; }
}
