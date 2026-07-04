package com.quickbite.repository;

import com.quickbite.entity.Notification;
import java.util.*;
import java.util.concurrent.*;

public class NotificationRepository {
    private static final List<Notification> notifications = new CopyOnWriteArrayList<>();

    static {
        notifications.add(new Notification("not-1", "u-1", "ORDER_STATUS", "Your order #ord-102 from Sushi Master has been delivered! Enjoy your meal.", false, "2026-07-03T12:35:00.000Z"));
    }

    public List<Notification> findAll() {
        return notifications;
    }

    public List<Notification> findByUserId(String userId) {
        List<Notification> result = new ArrayList<>();
        for (Notification n : notifications) {
            if (n.userId.equals(userId)) result.add(n);
        }
        return result;
    }

    public void save(Notification n) {
        notifications.add(n);
    }
}
