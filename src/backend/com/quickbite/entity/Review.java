package com.quickbite.entity;

import com.quickbite.util.Utils;

public class Review {
    public String id;
    public String orderId;
    public String customerId;
    public String customerName;
    public String restaurantId;
    public int rating; // Food rating
    public int deliveryRating; // Delivery rating
    public String comment;
    public String createdAt;

    public Review(String id, String orderId, String customerId, String customerName, String restaurantId,
                  int rating, int deliveryRating, String comment, String createdAt) {
        this.id = id;
        this.orderId = orderId;
        this.customerId = customerId;
        this.customerName = customerName;
        this.restaurantId = restaurantId;
        this.rating = rating;
        this.deliveryRating = deliveryRating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"orderId\":\"" + Utils.escape(orderId) + "\"," +
                "\"customerId\":\"" + Utils.escape(customerId) + "\"," +
                "\"customerName\":\"" + Utils.escape(customerName) + "\"," +
                "\"restaurantId\":\"" + Utils.escape(restaurantId) + "\"," +
                "\"rating\":" + rating + "," +
                "\"deliveryRating\":" + deliveryRating + "," +
                "\"comment\":\"" + Utils.escape(comment) + "\"," +
                "\"createdAt\":\"" + Utils.escape(createdAt) + "\"" +
                "}";
    }
}
