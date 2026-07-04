package com.quickbite.controller;

import com.quickbite.entity.MenuChangeRequest;
import com.quickbite.entity.User;
import com.quickbite.service.MenuChangeRequestService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.List;
import java.util.NoSuchElementException;

public class MenuChangeRequestController extends BaseController {
    private final MenuChangeRequestService requestService;

    public MenuChangeRequestController(MenuChangeRequestService requestService) {
        this.requestService = requestService;
    }

    public void getMenuChangeRequests(HttpExchange exchange, User authUser) throws IOException {
        List<MenuChangeRequest> requests = requestService.getRequestsForUser(authUser);
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (MenuChangeRequest req : requests) {
            if (!first) sb.append(",");
            sb.append(req.toJson());
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void approveRequest(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (!authUser.role.equals("ADMIN")) {
                sendError(exchange, 403, "Access forbidden. Insufficient permissions.");
                return;
            }

            String body = readBody(exchange);
            String comment = JsonHelper.getStr(body, "reviewComment");

            MenuChangeRequest req = requestService.approveRequest(id, comment);
            sendJson(exchange, 200, req.toJson());
        } catch (IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void rejectRequest(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (!authUser.role.equals("ADMIN")) {
                sendError(exchange, 403, "Access forbidden. Insufficient permissions.");
                return;
            }

            String body = readBody(exchange);
            String comment = JsonHelper.getStr(body, "reviewComment");

            MenuChangeRequest req = requestService.rejectRequest(id, comment);
            sendJson(exchange, 200, req.toJson());
        } catch (IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void createItemRequest(HttpExchange exchange, User authUser) throws IOException {
        try {
            if (authUser.role.equals("CUSTOMER")) {
                sendError(exchange, 403, "Access forbidden. Customer cannot submit menu change requests.");
                return;
            }

            String body = readBody(exchange);
            String categoryId = JsonHelper.getStr(body, "categoryId");
            String name = JsonHelper.getStr(body, "name");
            String description = JsonHelper.getStr(body, "description");
            String priceStr = JsonHelper.getStr(body, "price");
            Boolean isAvailable = JsonHelper.getBool(body, "isAvailable");

            if (categoryId == null || name == null || priceStr == null) {
                sendError(exchange, 400, "Category, item name, and price are required.");
                return;
            }

            double price = Double.parseDouble(priceStr.trim());
            MenuChangeRequest req = requestService.createItemRequest(authUser, categoryId, name, description, price, isAvailable);
            sendJson(exchange, 201, req.toJson());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void updateItemRequest(HttpExchange exchange, User authUser, String itemId) throws IOException {
        try {
            if (authUser.role.equals("CUSTOMER")) {
                sendError(exchange, 403, "Access forbidden. Customer cannot submit menu change requests.");
                return;
            }

            String body = readBody(exchange);
            String categoryId = JsonHelper.getStr(body, "categoryId");
            String name = JsonHelper.getStr(body, "name");
            String description = JsonHelper.getStr(body, "description");
            String priceStr = JsonHelper.getStr(body, "price");
            Boolean isAvailable = JsonHelper.getBool(body, "isAvailable");

            Double price = priceStr != null ? Double.parseDouble(priceStr.trim()) : null;
            MenuChangeRequest req = requestService.updateItemRequest(authUser, itemId, categoryId, name, description, price, isAvailable);
            sendJson(exchange, 200, req.toJson());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void deleteItemRequest(HttpExchange exchange, User authUser, String itemId) throws IOException {
        try {
            if (authUser.role.equals("CUSTOMER")) {
                sendError(exchange, 403, "Access forbidden. Customer cannot submit menu change requests.");
                return;
            }

            MenuChangeRequest req = requestService.deleteItemRequest(authUser, itemId);
            sendJson(exchange, 200, req.toJson());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void createCategoryRequest(HttpExchange exchange, User authUser, String id) throws IOException {
        try {
            if (authUser.role.equals("CUSTOMER")) {
                sendError(exchange, 403, "Access forbidden. Customer cannot submit menu change requests.");
                return;
            }

            String body = readBody(exchange);
            String name = JsonHelper.getStr(body, "name");

            if (name == null || name.trim().isEmpty()) {
                sendError(exchange, 400, "Category name is required.");
                return;
            }

            MenuChangeRequest req = requestService.createCategoryRequest(authUser, id, name);
            sendJson(exchange, 201, req.toJson());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }
}
