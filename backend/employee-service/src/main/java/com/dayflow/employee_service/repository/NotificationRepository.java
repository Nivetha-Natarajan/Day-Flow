package com.dayflow.employee_service.repository;

import com.dayflow.employee_service.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdOrUserIdOrderByIdDesc(String userId, String all);
}
