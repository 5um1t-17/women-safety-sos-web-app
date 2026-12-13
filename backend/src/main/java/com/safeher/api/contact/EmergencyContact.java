package com.safeher.api.contact;

import com.safeher.api.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.OffsetDateTime;

@Entity
@Table(name = "emergency_contacts")
@Getter @Setter
public class EmergencyContact {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(name = "contact_name", nullable = false, length = 160)
    private String contactName;
    @Column(name = "contact_phone", nullable = false, length = 40)
    private String contactPhone;
    @Column(nullable = false, length = 320)
    private String email;
    @Column(nullable = false, length = 80)
    private String relationship;
    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private OffsetDateTime createdAt;
}
