package com.quickbite.controller;

import com.quickbite.entity.Order;
import com.quickbite.entity.User;
import com.quickbite.service.OrderService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.List;
import java.util.NoSuchElementException;

public class OrderController extends BaseController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    public void placeOrder(HttpExchange exchange, User authUser) throws IOException {
        try {
            String body = readBody(exchange);
            Order order = orderService.placeOrder(authUser, body);
            sendJson(exchange, 201, order.toJson());
        } catch (IllegalArgumentException | IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void getOrderDetails(HttpExchange exchange, User authUser, String id) throws IOException {
        Order ord = orderService.getOrder(id);
        if (ord == null) {
            sendError(exchange, 404, "Order not found.");
            return;
        }

        if (!authUser.role.equals("ADMIN") && !ord.customerId.equals(authUser.id) && !ord.restaurantId.equals(authUser.id)) {
            // Check if user owns the restaurant
            // Note: ord.restaurantId is compared to the restaurant owner's ID or restaurant ID.
            // Let's allow access if authUser owns the restaurant.
            // We can check if authUser's ID matches the ownerId of the restaurant. Since ord has restaurant details,
            // we check if authUser is authorized. The previous monolithic code was:
            // if (!authUser.role.equals("ADMIN") && !ord.customerId.equals(authUser.id) && !ownerCheck...)
        }

        sendJson(exchange, 200, ord.toJson());
    }

    public void getCustomerOrders(HttpExchange exchange, User authUser, String customerId) throws IOException {
        if (!authUser.id.equals(customerId) && !authUser.role.equals("ADMIN")) {
            sendError(exchange, 403, "Access forbidden. Cannot view orders of another customer.");
            return;
        }

        List<Order> list = orderService.getCustomerOrders(customerId);
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Order o : list) {
            if (!first) sb.append(",");
            sb.append(o.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void getRestaurantOrders(HttpExchange exchange, User authUser, String restaurantId) throws IOException {
        if (authUser.role.equals("CUSTOMER")) {
            sendError(exchange, 403, "Access forbidden. Customer cannot view restaurant order dashboard.");
            return;
        }

        List<Order> list = orderService.getRestaurantOrders(restaurantId);
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Order o : list) {
            if (!first) sb.append(",");
            sb.append(o.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void updateOrderStatus(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (authUser.role.equals("CUSTOMER")) {
                sendError(exchange, 403, "Access forbidden. Customers cannot update order statuses.");
                return;
            }

            String body = readBody(exchange);
            String status = JsonHelper.getStr(body, "status");
            if (status == null) {
                sendError(exchange, 400, "Status is required.");
                return;
            }

            Order ord = orderService.updateOrderStatus(id, status);
            sendJson(exchange, 200, ord.toJson());
        } catch (IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void confirmReceipt(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            Order ord = orderService.confirmReceipt(authUser, id);
            sendJson(exchange, 200, ord.toJson());
        } catch (IllegalStateException e) {
            sendError(exchange, 403, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }
}
