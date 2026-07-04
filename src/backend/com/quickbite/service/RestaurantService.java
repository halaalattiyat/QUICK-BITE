package com.quickbite.service;

import com.quickbite.entity.Restaurant;
import com.quickbite.entity.MenuCategory;
import com.quickbite.entity.MenuItem;
import com.quickbite.entity.Review;
import com.quickbite.repository.RestaurantRepository;
import com.quickbite.repository.MenuCategoryRepository;
import com.quickbite.repository.MenuItemRepository;
import com.quickbite.repository.ReviewRepository;
import java.util.*;

public class RestaurantService {
    private final RestaurantRepository restaurantRepository;
    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository menuItemRepository;
    private final ReviewRepository reviewRepository;

    public RestaurantService(RestaurantRepository restaurantRepository,
                             MenuCategoryRepository categoryRepository,
                             MenuItemRepository menuItemRepository,
                             ReviewRepository reviewRepository) {
        this.restaurantRepository = restaurantRepository;
        this.categoryRepository = categoryRepository;
        this.menuItemRepository = menuItemRepository;
        this.reviewRepository = reviewRepository;
    }

    public double getAverageRating(String restaurantId) {
        List<Review> reviews = reviewRepository.findByRestaurantId(restaurantId);
        if (reviews.isEmpty()) return 4.5;
        double total = 0;
        for (Review r : reviews) {
            total += r.rating;
        }
        double avg = total / reviews.size();
        return Math.round(avg * 10.0) / 10.0;
    }

    public List<Restaurant> getActiveRestaurants() {
        List<Restaurant> active = new ArrayList<>();
        for (Restaurant r : restaurantRepository.findAll()) {
            if (r.isActive) {
                active.add(r);
            }
        }
        return active;
    }

    public Restaurant getRestaurant(String id) {
        return restaurantRepository.findById(id).orElse(null);
    }

    public static class RestaurantDetails {
        public Restaurant restaurant;
        public List<MenuCategory> categories;
        public List<MenuItem> items;
        public double rating;

        public RestaurantDetails(Restaurant restaurant, List<MenuCategory> categories, List<MenuItem> items, double rating) {
            this.restaurant = restaurant;
            this.categories = categories;
            this.items = items;
            this.rating = rating;
        }
    }

    public RestaurantDetails getRestaurantDetails(String restaurantId) {
        Restaurant rest = getRestaurant(restaurantId);
        if (rest == null) return null;

        List<MenuCategory> cats = categoryRepository.findByRestaurantId(restaurantId);
        List<String> catIds = new ArrayList<>();
        for (MenuCategory c : cats) {
            catIds.add(c.id);
        }

        List<MenuItem> items = new ArrayList<>();
        for (MenuItem m : menuItemRepository.findAll()) {
            if (catIds.contains(m.categoryId)) {
                items.add(m);
            }
        }

        double rating = getAverageRating(restaurantId);
        return new RestaurantDetails(rest, cats, items, rating);
    }
}
