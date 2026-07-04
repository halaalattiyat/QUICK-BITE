package com.quickbite.entity;

import com.quickbite.util.Utils;

public class Restaurant {
    public String id;
    public String name;
    public String description;
    public String logoUrl;
    public boolean isActive;
    public String ownerId;

    public Restaurant(String id, String name, String description, String logoUrl, boolean isActive, String ownerId) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.logoUrl = logoUrl;
        this.isActive = isActive;
        this.ownerId = ownerId;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"," +
                "\"description\":\"" + Utils.escape(description) + "\"," +
                "\"logoUrl\":\"" + Utils.escape(logoUrl) + "\"," +
                "\"isActive\":" + isActive + "," +
                "\"ownerId\":\"" + Utils.escape(ownerId) + "\"" +
                "}";
    }

    public String toJsonWithRating(double rating) {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"," +
                "\"description\":\"" + Utils.escape(description) + "\"," +
                "\"logoUrl\":\"" + Utils.escape(logoUrl) + "\"," +
                "\"isActive\":" + isActive + "," +
                "\"ownerId\":\"" + Utils.escape(ownerId) + "\"," +
                "\"rating\":" + rating +
                "}";
    }
}
