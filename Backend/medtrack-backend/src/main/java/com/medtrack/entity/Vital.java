package com.medtrack.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "vitals")
public class Vital {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ✅ USER MAPPING
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String type;     // bp / sugar / weight
    private String value1;
    private String value2;
    private String unit;

    private String date;   // yyyy-MM-dd
    private String time;   // HH:mm

    @Column(length = 500)
    private String note;

    // ✅ GETTERS & SETTERS (MANUAL)

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {   // ✅ ERROR FIXED HERE
        this.user = user;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getValue1() {
        return value1;
    }

    public void setValue1(String value1) {
        this.value1 = value1;
    }

    public String getValue2() {
        return value2;
    }

    public void setValue2(String value2) {
        this.value2 = value2;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getDate() {     // ✅ ERROR FIXED HERE
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getTime() {     // ✅ ERROR FIXED HERE
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
