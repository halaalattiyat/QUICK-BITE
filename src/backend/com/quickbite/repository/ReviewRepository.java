package com.quickbite.repository;

import com.quickbite.entity.Review;
import java.util.*;
import java.util.concurrent.*;

public class ReviewRepository {
    private static final List<Review> reviews = new CopyOnWriteArrayList<>();

    static {
        reviews.add(new Review("rev-1", "ord-101", "u-1", "Alex Customer", "r-1", 5, 5, "Absolutely delicious! The garlic truffle fries are to die for. Burger was perfectly cooked.", "2026-07-02T14:00:00.000Z"));
        reviews.add(new Review("rev-2", "ord-102", "u-1", "Alex Customer", "r-2", 4, 4, "Great ramen broth and toppings. Roll was fresh but a bit small. Overall wonderful meal!", "2026-07-03T15:00:00.000Z"));
    }

    public List<Review> findAll() {
        return reviews;
    }

    public List<Review> findByRestaurantId(String restaurantId) {
        List<Review> result = new ArrayList<>();
        for (Review r : reviews) {
            if (r.restaurantId.equals(restaurantId)) result.add(r);
        }
        return result;
    }

    public boolean hasReviewed(String orderId) {
        for (Review r : reviews) {
            if (r.orderId.equals(orderId)) return true;
        }
        return false;
    }

    public void save(Review r) {
        reviews.add(r);
    }
}
