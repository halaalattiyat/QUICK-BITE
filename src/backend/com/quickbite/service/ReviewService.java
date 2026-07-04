package com.quickbite.service;

import com.quickbite.entity.Order;
import com.quickbite.entity.Review;
import com.quickbite.entity.User;
import com.quickbite.repository.ReviewRepository;
import com.quickbite.repository.OrderRepository;
import com.quickbite.util.Utils;
import java.util.NoSuchElementException;

public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final OrderRepository orderRepository;

    public ReviewService(ReviewRepository reviewRepository, OrderRepository orderRepository) {
        this.reviewRepository = reviewRepository;
        this.orderRepository = orderRepository;
    }

    public Review submitReview(User authUser, String orderId, int rating, int deliveryRating, String comment) throws Exception {
        Order ord = orderRepository.findById(orderId).orElse(null);
        if (ord == null) {
            throw new NoSuchElementException("Order not found.");
        }

        if (!ord.status.equals("DELIVERED")) {
            throw new IllegalStateException("Reviews are only permitted for delivered orders.");
        }

        if (reviewRepository.hasReviewed(orderId)) {
            throw new IllegalStateException("You have already submitted a review for this order.");
        }

        int ratingBound = Math.max(1, Math.min(5, rating));
        int deliveryRatingBound = Math.max(1, Math.min(5, deliveryRating));

        Review rev = new Review(
            "rev-" + (reviewRepository.findAll().size() + 1),
            orderId, authUser.id, authUser.name, ord.restaurantId,
            ratingBound, deliveryRatingBound, comment == null ? "" : comment.trim(), Utils.getNowIso()
        );
        reviewRepository.save(rev);

        return rev;
    }
}
