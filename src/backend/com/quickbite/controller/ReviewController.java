package com.quickbite.controller;

import com.quickbite.entity.Review;
import com.quickbite.entity.User;
import com.quickbite.service.ReviewService;
import com.quickbite.util.JsonHelper;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.util.NoSuchElementException;

public class ReviewController extends BaseController {
    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    public void submitReview(HttpExchange exchange, User authUser) throws IOException {
        try {
            String body = readBody(exchange);
            String orderId = JsonHelper.getStr(body, "orderId");
            String ratingStr = JsonHelper.getStr(body, "rating");
            String deliveryRatingStr = JsonHelper.getStr(body, "deliveryRating");
            String comment = JsonHelper.getStr(body, "comment");

            if (orderId == null || ratingStr == null) {
                sendError(exchange, 400, "Order ID and rating are required.");
                return;
            }

            int rating = Integer.parseInt(ratingStr.trim());
            int deliveryRating = (deliveryRatingStr != null) ? Integer.parseInt(deliveryRatingStr.trim()) : rating;
            Review rev = reviewService.submitReview(authUser, orderId, rating, deliveryRating, comment);
            sendJson(exchange, 201, rev.toJson());
        } catch (IllegalStateException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (NoSuchElementException e) {
            sendError(exchange, 404, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }
}
