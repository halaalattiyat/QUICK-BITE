package com.quickbite.entity;

public class AdminSettings {
    public double deliveryBaseRate = 2.50;
    public double platformCommissionRate = 0.12;
    public double taxRate = 0.05;
    public boolean allowGuestCheckouts = false;
    public boolean maintenanceMode = false;

    public String toJson() {
        return "{" +
                "\"deliveryBaseRate\":" + deliveryBaseRate + "," +
                "\"platformCommissionRate\":" + platformCommissionRate + "," +
                "\"taxRate\":" + taxRate + "," +
                "\"allowGuestCheckouts\":" + allowGuestCheckouts + "," +
                "\"maintenanceMode\":" + maintenanceMode +
                "}";
    }
}
