package com.quickbite.entity;

import com.quickbite.util.Utils;

public class Payment {
    public String id;
    public String orderId;
    public String method;
    public String status;
    public double amount;
    public String paidAt;

    public Payment(String id, String orderId, String method, String status, double amount, String paidAt) {
        this.id = id;
        this.orderId = orderId;
        this.method = method;
        this.status = status;
        this.amount = amount;
        this.paidAt = paidAt;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"orderId\":\"" + Utils.escape(orderId) + "\"," +
                "\"method\":\"" + Utils.escape(method) + "\"," +
                "\"status\":\"" + Utils.escape(status) + "\"," +
                "\"amount\":" + amount + "," +
                "\"paidAt\":\"" + Utils.escape(paidAt) + "\"" +
                "}";
    }
}
