package com.safeher.api.contact;

import com.safeher.api.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class EmergencyContactService {
    private final EmergencyContactRepository contacts;

    public EmergencyContactService(EmergencyContactRepository contacts) { this.contacts = contacts; }

    public EmergencyContact create(User user, String name, String phone, String email, String relationship) {
        EmergencyContact contact = new EmergencyContact();
        contact.setUser(user);
        contact.setContactName(name.trim());
        contact.setContactPhone(phone.trim());
        contact.setEmail(email.trim().toLowerCase());
        contact.setRelationship(relationship.trim());
        return contacts.save(contact);
    }

    @Transactional(readOnly = true)
    public List<EmergencyContactResponse> list(Long userId) {
        return contacts.findAllByUserIdOrderByIdAsc(userId).stream().map(EmergencyContactResponse::from).toList();
    }
}
