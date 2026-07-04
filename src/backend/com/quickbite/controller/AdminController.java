package com.quickbite.controller;

import com.quickbite.entity.AdminSettings;
import com.quickbite.entity.Restaurant;
import com.quickbite.entity.User;
import com.quickbite.service.AdminService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.List;
import java.util.NoSuchElementException;

public class AdminController extends BaseController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    private boolean checkAdmin(HttpExchange exchange, User authUser) throws IOException {
        if (!authUser.role.equals("ADMIN")) {
            sendError(exchange, 403, "Access forbidden. Insufficient permissions.");
            return false;
        }
        return true;
    }

    public void getFilteredUsers(HttpExchange exchange, User authUser, String query) throws IOException {
        if (!checkAdmin(exchange, authUser)) return;

        // Parse query params manually
        String search = null;
        String role = null;
        if (query != null && !query.isEmpty()) {
            String[] pairs = query.split("&");
            for (String pair : pairs) {
                String[] kv = pair.split("=");
                if (kv.length == 2) {
                    if (kv[0].equals("search")) search = kv[1];
                    if (kv[0].equals("role")) role = kv[1];
                }
            }
        }

        List<User> list = adminService.getFilteredUsers(search, role);
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (User u : list) {
            if (!first) sb.append(",");
            sb.append(u.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void toggleUserStatus(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (!checkAdmin(exchange, authUser)) return;

            String body = readBody(exchange);
            Boolean isActive = JsonHelper.getBool(body, "isActive");
            if (isActive == null) {
                sendError(exchange, 400, "isActive status parameter is required.");
                return;
            }

            User u = adminService.toggleUserStatus(id, isActive);
            sendJson(exchange, 200, u.toJson());
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void getAllRestaurants(HttpExchange exchange, User authUser) throws IOException {
        if (!checkAdmin(exchange, authUser)) return;

        List<Restaurant> list = adminService.getAllRestaurants();
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Restaurant r : list) {
            if (!first) sb.append(",");
            sb.append(r.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void toggleRestaurantStatus(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (!checkAdmin(exchange, authUser)) return;

            String body = readBody(exchange);
            Boolean isActive = JsonHelper.getBool(body, "isActive");
            if (isActive == null) {
                sendError(exchange, 400, "isActive status parameter is required.");
                return;
            }

            Restaurant r = adminService.toggleRestaurantStatus(id, isActive);
            sendJson(exchange, 200, r.toJson());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void getSettings(HttpExchange exchange, User authUser) throws IOException {
        if (!checkAdmin(exchange, authUser)) return;
        sendJson(exchange, 200, adminService.getSettings().toJson());
    }

    public void updateSettings(HttpExchange exchange, User authUser) throws IOException {
        try {
            if (!checkAdmin(exchange, authUser)) return;

            String body = readBody(exchange);
            String baseRateStr = JsonHelper.getStr(body, "deliveryBaseRate");
            String commRateStr = JsonHelper.getStr(body, "platformCommissionRate");
            String taxRateStr = JsonHelper.getStr(body, "taxRate");
            Boolean allowGuest = JsonHelper.getBool(body, "allowGuestCheckouts");
            Boolean maint = JsonHelper.getBool(body, "maintenanceMode");

            Double baseRate = baseRateStr != null ? Double.parseDouble(baseRateStr) : null;
            Double commRate = commRateStr != null ? Double.parseDouble(commRateStr) : null;
            Double taxRate = taxRateStr != null ? Double.parseDouble(taxRateStr) : null;

            AdminSettings settings = adminService.updateSettings(baseRate, commRate, taxRate, allowGuest, maint);
            sendJson(exchange, 200, settings.toJson());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void getStats(HttpExchange exchange, User authUser) throws IOException {
        if (!checkAdmin(exchange, authUser)) return;

        AdminService.AdminStats stats = adminService.getStats();
        String statsJson = "{" +
                "\"userCount\":" + stats.userCount + "," +
                "\"restaurantCount\":" + stats.restaurantCount + "," +
                "\"orderCount\":" + stats.orderCount + "," +
                "\"totalSales\":" + stats.totalSales +
                "}";
        sendJson(exchange, 200, statsJson);
    }
}
