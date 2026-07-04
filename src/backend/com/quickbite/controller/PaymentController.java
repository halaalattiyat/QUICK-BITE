package com.quickbite.controller;

import com.quickbite.service.PaymentService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.NoSuchElementException;

public class PaymentController extends BaseController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    public void recordMockPayment(HttpExchange exchange) throws IOException {
        try {
            String body = readBody(exchange);
            String orderId = JsonHelper.getStr(body, "orderId");
            String paymentMethod = JsonHelper.getStr(body, "paymentMethod");

            if (orderId == null || paymentMethod == null) {
                sendError(exchange, 400, "Order ID and payment method are required.");
                return;
            }

            PaymentService.PaymentResult result = paymentService.recordMockPayment(orderId, paymentMethod);
            String resp = "{" +
                    "\"payment\":" + result.payment.toJson() + "," +
                    "\"order\":" + result.order.toJson() +
                    "}";
            sendJson(exchange, 200, resp);
        } catch (IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }
}
