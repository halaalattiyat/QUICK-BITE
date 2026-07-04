package com.quickbite.entity;

import com.quickbite.util.Utils;

public class Notification {
    public String id;
    public String userId;
    public String type;
    public String message;
    public boolean isRead;
    public String createdAt;

    public Notification(String id, String userId, String type, String message, boolean isRead, String createdAt) {
        this.id = id;
        this.userId = userId;
        this.type = type;
        this.message = message;
        this.isRead = isRead;
        this.createdAt = createdAt;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"userId\":\"" + Utils.escape(userId) + "\"," +
                "\"type\":\"" + Utils.escape(type) + "\"," +
                "\"message\":\"" + Utils.escape(message) + "\"," +
                "\"isRead\":" + isRead + "," +
                "\"createdAt\":\"" + Utils.escape(createdAt) + "\"" +
                "}";
    }
}
