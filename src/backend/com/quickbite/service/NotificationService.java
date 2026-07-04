package com.quickbite.service;

import com.quickbite.entity.Notification;
import com.quickbite.repository.NotificationRepository;
import java.util.List;

public class NotificationService {
    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<Notification> getMyNotifications(String userId) {
        List<Notification> list = notificationRepository.findByUserId(userId);
        list.sort((a, b) -> b.createdAt.compareTo(a.createdAt));
        return list;
    }

    public void readAll(String userId) {
        for (Notification n : notificationRepository.findAll()) {
            if (n.userId.equals(userId)) {
                n.isRead = true;
            }
        }
    }

    public Notification readSingle(String userId, String id) {
        for (Notification n : notificationRepository.findAll()) {
            if (n.id.equals(id) && n.userId.equals(userId)) {
                n.isRead = true;
                return n;
            }
        }
        return null;
    }
}
