package com.safeher.api.alert;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SosAlertRepository extends JpaRepository<SosAlert, Long> {
    List<SosAlert> findAllByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<SosAlert> findAllByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status, Pageable pageable);
}
