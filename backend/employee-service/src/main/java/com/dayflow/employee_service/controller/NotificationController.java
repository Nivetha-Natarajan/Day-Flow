package com.dayflow.employee_service.controller;

import com.dayflow.employee_service.model.Notification;
import com.dayflow.employee_service.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping
    public List<Notification> getNotifications(@RequestParam(required = false, defaultValue = "ALL") String userId) {
        return notificationRepository.findByUserIdOrUserIdOrderByIdDesc(userId, "ALL");
    }

    @PostMapping
    public Notification createNotification(@RequestBody Notification notification) {
        return notificationRepository.save(notification);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(@PathVariable Long id, @RequestParam String userId) {
        return notificationRepository.findById(id)
                .map(notif -> {
                    if ("ALL".equalsIgnoreCase(notif.getUserId())) {
                        String current = notif.getReadBy() == null ? "" : notif.getReadBy();
                        List<String> list = Arrays.asList(current.split(","));
                        if (!list.contains(userId)) {
                            notif.setReadBy(current.isEmpty() ? userId : current + "," + userId);
                        }
                    } else {
                        notif.setRead(true);
                    }
                    return ResponseEntity.ok(notificationRepository.save(notif));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/mark-all-read")
    public ResponseEntity<?> markAllRead(@RequestParam String userId) {
        List<Notification> all = notificationRepository.findByUserIdOrUserIdOrderByIdDesc(userId, "ALL");
        for (Notification notif : all) {
            if ("ALL".equalsIgnoreCase(notif.getUserId())) {
                String current = notif.getReadBy() == null ? "" : notif.getReadBy();
                List<String> list = Arrays.asList(current.split(","));
                if (!list.contains(userId)) {
                    notif.setReadBy(current.isEmpty() ? userId : current + "," + userId);
                }
            } else {
                notif.setRead(true);
            }
            notificationRepository.save(notif);
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Long id) {
        return notificationRepository.findById(id)
                .map(notif -> {
                    notificationRepository.delete(notif);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
