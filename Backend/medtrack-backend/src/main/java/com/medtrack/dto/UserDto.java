package com.medtrack.dto;

public class UserDto {

    private Long id;
    private String email;
    private String name;
    private Integer age;
    private String gender;
    private String conditions;
    private String doctorName;
    private String doctorPhone;
    private String emergencyName;
    private String emergencyPhone;
    private String notes;

    // ✅ No-args Constructor
    public UserDto() {
    }

    // ✅ All-args Constructor
    public UserDto(Long id, String email, String name, Integer age, String gender,
                   String conditions, String doctorName, String doctorPhone,
                   String emergencyName, String emergencyPhone, String notes) {
        this.id = id;
        this.email = email;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.conditions = conditions;
        this.doctorName = doctorName;
        this.doctorPhone = doctorPhone;
        this.emergencyName = emergencyName;
        this.emergencyPhone = emergencyPhone;
        this.notes = notes;
    }

    // ✅ Getters & Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }

    public String getName() {
        return name;
    }    

    public void setName(String name) {
        this.name = name;
    }

    public Integer getAge() {
        return age;
    }    

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }    

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getConditions() {
        return conditions;
    }    

    public void setConditions(String conditions) {
        this.conditions = conditions;
    }

    public String getDoctorName() {
        return doctorName;
    }    

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDoctorPhone() {
        return doctorPhone;
    }    

    public void setDoctorPhone(String doctorPhone) {
        this.doctorPhone = doctorPhone;
    }

    public String getEmergencyName() {
        return emergencyName;
    }    

    public void setEmergencyName(String emergencyName) {
        this.emergencyName = emergencyName;
    }

    public String getEmergencyPhone() {
        return emergencyPhone;
    }    

    public void setEmergencyPhone(String emergencyPhone) {
        this.emergencyPhone = emergencyPhone;
    }

    public String getNotes() {
        return notes;
    }    

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
