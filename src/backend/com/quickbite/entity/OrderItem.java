package com.quickbite.entity;

import com.quickbite.util.Utils;

public class OrderItem {
    public String id;
    public String orderId;
    public String menuItemId;
    public String name;
    public int quantity;
    public double unitPrice;
    public String notes;

    public OrderItem(String id, String orderId, String menuItemId, String name, int quantity, double unitPrice, String notes) {
        this.id = id;
        this.orderId = orderId;
        this.menuItemId = menuItemId;
        this.name = name;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.notes = notes;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"orderId\":\"" + Utils.escape(orderId) + "\"," +
                "\"menuItemId\":\"" + Utils.escape(menuItemId) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"," +
                "\"quantity\":" + quantity + "," +
                "\"unitPrice\":" + unitPrice + "," +
                "\"notes\":\"" + Utils.escape(notes) + "\"" +
                "}";
    }
}
