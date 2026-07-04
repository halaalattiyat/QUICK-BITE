package com.quickbite.controller;

import com.quickbite.entity.User;
import com.quickbite.service.AuthService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.Headers;
import java.io.IOException;

public class DispatcherServlet implements HttpHandler {
    private final AuthService authService;
    private final AuthController authController;
    private final RestaurantController restaurantController;
    private final OrderController orderController;
    private final PaymentController paymentController;
    private final ReviewController reviewController;
    private final NotificationController notificationController;
    private final MenuChangeRequestController menuChangeRequestController;
    private final AdminController adminController;

    public DispatcherServlet(AuthService authService,
                             AuthController authController,
                             RestaurantController restaurantController,
                             OrderController orderController,
                             PaymentController paymentController,
                             ReviewController reviewController,
                             NotificationController notificationController,
                             MenuChangeRequestController menuChangeRequestController,
                             AdminController adminController) {
        this.authService = authService;
        this.authController = authController;
        this.restaurantController = restaurantController;
        this.orderController = orderController;
        this.paymentController = paymentController;
        this.reviewController = reviewController;
        this.notificationController = notificationController;
        this.menuChangeRequestController = menuChangeRequestController;
        this.adminController = adminController;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        Headers respHeaders = exchange.getResponseHeaders();
        respHeaders.set("Access-Control-Allow-Origin", "*");
        respHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        respHeaders.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
            exchange.sendResponseHeaders(200, -1);
            return;
        }

        try {
            route(exchange);
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    private void route(HttpExchange exchange) throws Exception {
        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod();
        String query = exchange.getRequestURI().getRawQuery();

        System.out.println("[DispatcherServlet LOG] " + method + " " + path + (query != null ? "?" + query : ""));

        // 1. HEALTH (No auth)
        if (path.equals("/api/health") && method.equals("GET")) {
            String json = "{\"status\":\"ok\"}";
            sendJson(exchange, 200, json);
            return;
        }

        // 2. AUTH: REGISTER & LOGIN (No auth required)
        if (path.equals("/api/auth/register") && method.equals("POST")) {
            authController.register(exchange);
            return;
        }
        if (path.equals("/api/auth/login") && method.equals("POST")) {
            authController.login(exchange);
            return;
        }

        // 3. RESTAURANT RETRIEVAL (No auth required)
        if (path.equals("/api/restaurants") && method.equals("GET")) {
            restaurantController.getAllRestaurants(exchange);
            return;
        }
        if (path.startsWith("/api/restaurants/") && path.endsWith("/menu") && method.equals("GET")) {
            String id = path.substring("/api/restaurants/".length(), path.length() - "/menu".length());
            restaurantController.getRestaurantDetails(exchange, id);
            return;
        }
        if (path.startsWith("/api/restaurants/") && path.endsWith("/reviews") && method.equals("GET")) {
            String id = path.substring("/api/restaurants/".length(), path.length() - "/reviews".length());
            restaurantController.getRestaurantReviews(exchange, id);
            return;
        }

        // --- AUTHENTICATE ALL OTHER REQUESTS ---
        String authHeader = exchange.getRequestHeaders().getFirst("Authorization");
        User authUser = authService.authenticate(authHeader);
        if (authUser == null) {
            sendError(exchange, 401, "Unauthorized access. Invalid or missing Bearer token.");
            return;
        }

        // 4. RESTAURANT REPORTS: GET SALES
        if (path.startsWith("/api/restaurant/") && path.endsWith("/reports/sales") && method.equals("GET")) {
            String id = path.substring("/api/restaurant/".length(), path.length() - "/reports/sales".length());
            restaurantController.getReportsSales(exchange, authUser, id);
            return;
        }

        // 5. NOTIFICATIONS
        if (path.equals("/api/notifications/me") && method.equals("GET")) {
            notificationController.getMyNotifications(exchange, authUser);
            return;
        }
        if (path.equals("/api/notifications/read-all") && method.equals("POST")) {
            notificationController.readAllNotifications(exchange, authUser);
            return;
        }
        if (path.startsWith("/api/notifications/") && path.endsWith("/read") && method.equals("PATCH")) {
            String id = path.substring("/api/notifications/".length(), path.length() - "/read".length());
            notificationController.readSingleNotification(exchange, authUser, id);
            return;
        }

        // 6. REVIEWS
        if (path.equals("/api/reviews") && method.equals("POST")) {
            reviewController.submitReview(exchange, authUser);
            return;
        }

        // 7. PAYMENTS
        if (path.equals("/api/payments/mock") && method.equals("POST")) {
            paymentController.recordMockPayment(exchange);
            return;
        }

        // 8. ORDERS
        if (path.equals("/api/orders") && method.equals("POST")) {
            orderController.placeOrder(exchange, authUser);
            return;
        }
        if (path.startsWith("/api/orders/customer/") && method.equals("GET")) {
            String customerId = path.substring("/api/orders/customer/".length());
            orderController.getCustomerOrders(exchange, authUser, customerId);
            return;
        }
        if (path.startsWith("/api/orders/restaurant/") && method.equals("GET")) {
            String restaurantId = path.substring("/api/orders/restaurant/".length());
            orderController.getRestaurantOrders(exchange, authUser, restaurantId);
            return;
        }
        if (path.startsWith("/api/orders/") && path.endsWith("/status") && method.equals("PATCH")) {
            String id = path.substring("/api/orders/".length(), path.length() - "/status".length());
            orderController.updateOrderStatus(exchange, authUser, id);
            return;
        }
        if (path.startsWith("/api/orders/") && path.endsWith("/confirm-receipt") && method.equals("PATCH")) {
            String id = path.substring("/api/orders/".length(), path.length() - "/confirm-receipt".length());
            orderController.confirmReceipt(exchange, authUser, id);
            return;
        }
        if (path.startsWith("/api/orders/") && method.equals("GET")) {
            String id = path.substring("/api/orders/".length());
            orderController.getOrderDetails(exchange, authUser, id);
            return;
        }

        // 9. MENU CHANGE REQUESTS
        if (path.equals("/api/menu-change-requests") && method.equals("GET")) {
            menuChangeRequestController.getMenuChangeRequests(exchange, authUser);
            return;
        }
        if (path.startsWith("/api/menu-change-requests/") && path.endsWith("/approve") && method.equals("POST")) {
            String id = path.substring("/api/menu-change-requests/".length(), path.length() - "/approve".length());
            menuChangeRequestController.approveRequest(exchange, authUser, id);
            return;
        }
        if (path.startsWith("/api/menu-change-requests/") && path.endsWith("/reject") && method.equals("POST")) {
            String id = path.substring("/api/menu-change-requests/".length(), path.length() - "/reject".length());
            menuChangeRequestController.rejectRequest(exchange, authUser, id);
            return;
        }
        if (path.equals("/api/menu-items") && method.equals("POST")) {
            menuChangeRequestController.createItemRequest(exchange, authUser);
            return;
        }
        if (path.startsWith("/api/menu-items/") && method.equals("PUT")) {
            String id = path.substring("/api/menu-items/".length());
            menuChangeRequestController.updateItemRequest(exchange, authUser, id);
            return;
        }
        if (path.startsWith("/api/menu-items/") && method.equals("DELETE")) {
            String id = path.substring("/api/menu-items/".length());
            menuChangeRequestController.deleteItemRequest(exchange, authUser, id);
            return;
        }
        if (path.startsWith("/api/restaurants/") && path.endsWith("/categories") && method.equals("POST")) {
            String id = path.substring("/api/restaurants/".length(), path.length() - "/categories".length());
            menuChangeRequestController.createCategoryRequest(exchange, authUser, id);
            return;
        }

        // 10. ADMIN CONSOLE
        if (path.equals("/api/admin/users") && method.equals("GET")) {
            adminController.getFilteredUsers(exchange, authUser, query);
            return;
        }
        if (path.startsWith("/api/admin/users/") && path.endsWith("/status") && method.equals("PATCH")) {
            String id = path.substring("/api/admin/users/".length(), path.length() - "/status".length());
            adminController.toggleUserStatus(exchange, authUser, id);
            return;
        }
        if (path.equals("/api/admin/restaurants") && method.equals("GET")) {
            adminController.getAllRestaurants(exchange, authUser);
            return;
        }
        if (path.startsWith("/api/admin/restaurants/") && path.endsWith("/status") && method.equals("PATCH")) {
            String id = path.substring("/api/admin/restaurants/".length(), path.length() - "/status".length());
            adminController.toggleRestaurantStatus(exchange, authUser, id);
            return;
        }
        if (path.equals("/api/admin/settings") && method.equals("GET")) {
            adminController.getSettings(exchange, authUser);
            return;
        }
        if (path.equals("/api/admin/settings") && method.equals("PUT")) {
            adminController.updateSettings(exchange, authUser);
            return;
        }
        if (path.equals("/api/admin/stats") && method.equals("GET")) {
            adminController.getStats(exchange, authUser);
            return;
        }

        // Endpoint not found fallback
        sendError(exchange, 404, "Endpoint not found: " + path);
    }

    private void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (java.io.OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private void sendError(HttpExchange exchange, int status, String message) throws IOException {
        String json = "{\"message\":\"" + com.quickbite.util.Utils.escape(message) + "\"}";
        sendJson(exchange, status, json);
    }
}
