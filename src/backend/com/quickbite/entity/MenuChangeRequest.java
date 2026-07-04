package com.quickbite.entity;

import com.quickbite.util.Utils;

public class MenuChangeRequest {
    public String id;
    public String restaurantId;
    public String restaurantName;
    public String requesterId;
    public String requesterName;
    public String action;
    public String itemType;
    public String itemId;
    public String categoryId;
    public String name;
    public String description;
    public double price;
    public String imageUrl;
    public boolean isAvailable;
    public String status;
    public String createdAt;
    public String reviewedAt;
    public String reviewComment;

    public MenuChangeRequest(String id, String restaurantId, String restaurantName, String requesterId,
                              String requesterName, String action, String itemType, String itemId, String categoryId,
                              String name, String description, double price, String imageUrl, boolean isAvailable,
                              String status, String createdAt) {
        this.id = id;
        this.restaurantId = restaurantId;
        this.restaurantName = restaurantName;
        this.requesterId = requesterId;
        this.requesterName = requesterName;
        this.action = action;
        this.itemType = itemType;
        this.itemId = itemId;
        this.categoryId = categoryId;
        this.name = name;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
        this.isAvailable = isAvailable;
        this.status = status;
        this.createdAt = createdAt;
        this.reviewedAt = "";
        this.reviewComment = "";
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"restaurantId\":\"" + Utils.escape(restaurantId) + "\"," +
                "\"restaurantName\":\"" + Utils.escape(restaurantName) + "\"," +
                "\"requesterId\":\"" + Utils.escape(requesterId) + "\"," +
                "\"requesterName\":\"" + Utils.escape(requesterName) + "\"," +
                "\"action\":\"" + Utils.escape(action) + "\"," +
                "\"itemType\":\"" + Utils.escape(itemType) + "\"," +
                "\"itemId\":" + (itemId == null ? "null" : "\"" + Utils.escape(itemId) + "\"") + "," +
                "\"categoryId\":" + (categoryId == null ? "null" : "\"" + Utils.escape(categoryId) + "\"") + "," +
                "\"itemData\":{" +
                    "\"categoryId\":" + (categoryId == null ? "null" : "\"" + Utils.escape(categoryId) + "\"") + "," +
                    "\"name\":\"" + Utils.escape(name) + "\"," +
                    "\"description\":\"" + Utils.escape(description) + "\"," +
                    "\"price\":" + price + "," +
                    "\"imageUrl\":\"" + Utils.escape(imageUrl) + "\"," +
                    "\"isAvailable\":" + isAvailable +
                "}," +
                "\"status\":\"" + Utils.escape(status) + "\"," +
                "\"createdAt\":\"" + Utils.escape(createdAt) + "\"," +
                "\"reviewedAt\":\"" + Utils.escape(reviewedAt) + "\"," +
                "\"reviewComment\":\"" + Utils.escape(reviewComment) + "\"" +
                "}";
    }
}
