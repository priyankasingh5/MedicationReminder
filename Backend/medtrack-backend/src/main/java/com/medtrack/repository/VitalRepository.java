package com.medtrack.repository;

import com.medtrack.entity.Vital;
import com.medtrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VitalRepository extends JpaRepository<Vital, Long> {

    List<Vital> findByUserOrderByDateDescTimeDesc(User user);
}
