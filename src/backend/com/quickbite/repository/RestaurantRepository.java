package com.quickbite.repository;

import com.quickbite.entity.Restaurant;
import java.util.*;
import java.util.concurrent.*;

public class RestaurantRepository {
    private static final List<Restaurant> restaurants = new CopyOnWriteArrayList<>();

    static {
        restaurants.add(new Restaurant("r-1", "Burger Bistro", "Gourmet fire-grilled craft burgers, thick golden fries, and artisanal hand-spun milkshakes.", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80", true, "u-2"));
        restaurants.add(new Restaurant("r-2", "Sushi Master", "Premium fresh sushi rolls, authentic master-crafted sashimi, and piping-hot custom bowls of ramen.", "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop&q=80", true, "u-4"));
        restaurants.add(new Restaurant("r-3", "Pizza Palace", "Traditional stone-baked wood-fired Neapolitan pizzas, freshly stuffed calzones, and rich pastas.", "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80", true, "u-5"));
    }

    public List<Restaurant> findAll() {
        return restaurants;
    }

    public Optional<Restaurant> findById(String id) {
        for (Restaurant r : restaurants) {
            if (r.id.equals(id)) return Optional.of(r);
        }
        return Optional.empty();
    }

    public void save(Restaurant r) {
        restaurants.add(r);
    }
}
