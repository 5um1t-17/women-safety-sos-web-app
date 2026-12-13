package com.safeher.api.contact;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Long> {
    List<EmergencyContact> findAllByUserIdOrderByIdAsc(Long userId);
}
