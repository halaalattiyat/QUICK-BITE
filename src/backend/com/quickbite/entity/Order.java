package com.quickbite.entity;

import com.quickbite.util.Utils;
import java.util.List;

public class Order {
    public String id;
    public String customerId;
    public String customerName;
    public String restaurantId;
    public String restaurantName;
    public String status;
    public double totalAmount;
    public String deliveryAddress;
    public List<OrderItem> items;
    public String createdAt;
    public String updatedAt;
    public String paymentStatus;

    public Order(String id, String customerId, String customerName, String restaurantId, String restaurantName,
                 String status, double totalAmount, String deliveryAddress, List<OrderItem> items,
                 String createdAt, String updatedAt, String paymentStatus) {
        this.id = id;
        this.customerId = customerId;
        this.customerName = customerName;
        this.restaurantId = restaurantId;
        this.restaurantName = restaurantName;
        this.status = status;
        this.totalAmount = totalAmount;
        this.deliveryAddress = deliveryAddress;
        this.items = items;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.paymentStatus = paymentStatus;
    }

    public String toJson() {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (OrderItem oi : items) {
            if (!first) sb.append(",");
            sb.append(oi.toJson());
            first = false;
        }
        sb.append("]");

        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"customerId\":\"" + Utils.escape(customerId) + "\"," +
                "\"customerName\":\"" + Utils.escape(customerName) + "\"," +
                "\"restaurantId\":\"" + Utils.escape(restaurantId) + "\"," +
                "\"restaurantName\":\"" + Utils.escape(restaurantName) + "\"," +
                "\"status\":\"" + Utils.escape(status) + "\"," +
                "\"totalAmount\":" + totalAmount + "," +
                "\"deliveryAddress\":\"" + Utils.escape(deliveryAddress) + "\"," +
                "\"items\":" + sb.toString() + "," +
                "\"createdAt\":\"" + Utils.escape(createdAt) + "\"," +
                "\"updatedAt\":\"" + Utils.escape(updatedAt) + "\"," +
                "\"paymentStatus\":\"" + Utils.escape(paymentStatus) + "\"" +
                "}";
    }
}
