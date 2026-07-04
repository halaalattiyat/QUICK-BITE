package com.quickbite.entity;

import com.quickbite.util.Utils;

public class User {
    public String id;
    public String name;
    public String email;
    public String phone;
    public String role;
    public boolean isActive;
    public String createdAt;

    public User(String id, String name, String email, String phone, String role, boolean isActive, String createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.isActive = isActive;
        this.createdAt = createdAt;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"," +
                "\"email\":\"" + Utils.escape(email) + "\"," +
                "\"phone\":\"" + Utils.escape(phone) + "\"," +
                "\"role\":\"" + Utils.escape(role) + "\"," +
                "\"isActive\":" + isActive + "," +
                "\"createdAt\":\"" + Utils.escape(createdAt) + "\"" +
                "}";
    }
}
