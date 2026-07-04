package com.quickbite.controller;

import com.quickbite.entity.User;
import com.quickbite.service.AuthService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;

public class AuthController extends BaseController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public void register(HttpExchange exchange) throws IOException {
        try {
            String body = readBody(exchange);
            String name = JsonHelper.getStr(body, "name");
            String email = JsonHelper.getStr(body, "email");
            String password = JsonHelper.getStr(body, "password");
            String phone = JsonHelper.getStr(body, "phone");
            String role = JsonHelper.getStr(body, "role");

            if (name == null || email == null || password == null || phone == null) {
                sendError(exchange, 400, "All fields are required for registration.");
                return;
            }

            AuthService.AuthResult result = authService.register(name, email, password, phone, role);
            sendJson(exchange, 201, "{\"token\":\"" + result.token + "\",\"user\":" + result.user.toJson() + "}");
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    public void login(HttpExchange exchange) throws IOException {
        try {
            String body = readBody(exchange);
            String email = JsonHelper.getStr(body, "email");
            String password = JsonHelper.getStr(body, "password");

            if (email == null || password == null) {
                sendError(exchange, 400, "Email and password are required.");
                return;
            }

            AuthService.AuthResult result = authService.login(email, password);
            sendJson(exchange, 200, "{\"token\":\"" + result.token + "\",\"user\":" + result.user.toJson() + "}");
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (IllegalStateException e) {
            sendError(exchange, 403, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }
}
