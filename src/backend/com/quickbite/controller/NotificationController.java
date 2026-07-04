package com.quickbite.controller;

import com.quickbite.entity.Notification;
import com.quickbite.entity.User;
import com.quickbite.service.NotificationService;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.List;

public class NotificationController extends BaseController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    public void getMyNotifications(HttpExchange exchange, User authUser) throws IOException {
        List<Notification> list = notificationService.getMyNotifications(authUser.id);
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Notification n : list) {
            if (!first) sb.append(",");
            sb.append(n.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void readAllNotifications(HttpExchange exchange, User authUser) throws IOException {
        notificationService.readAll(authUser.id);
        sendJson(exchange, 200, "{\"success\":true}");
    }

    public void readSingleNotification(HttpExchange exchange, User authUser, String id) throws IOException {
        Notification n = notificationService.readSingle(authUser.id, id);
        if (n == null) {
            sendError(exchange, 404, "Notification not found or access denied.");
            return;
        }
        sendJson(exchange, 200, n.toJson());
    }
}
