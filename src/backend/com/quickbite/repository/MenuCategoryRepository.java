package com.quickbite.repository;

import com.quickbite.entity.MenuCategory;
import java.util.*;
import java.util.concurrent.*;

public class MenuCategoryRepository {
    private static final List<MenuCategory> categories = new CopyOnWriteArrayList<>();

    static {
        categories.add(new MenuCategory("c-1", "r-1", "Popular Burgers"));
        categories.add(new MenuCategory("c-2", "r-1", "Sizzling Sides"));
        categories.add(new MenuCategory("c-3", "r-1", "Cold Beverages"));
        categories.add(new MenuCategory("c-4", "r-2", "Sushi Rolls"));
        categories.add(new MenuCategory("c-5", "r-2", "Signature Bowls"));
        categories.add(new MenuCategory("c-6", "r-3", "Classic Pizzas"));
        categories.add(new MenuCategory("c-7", "r-3", "Appetizers"));
    }

    public List<MenuCategory> findAll() {
        return categories;
    }

    public List<MenuCategory> findByRestaurantId(String restaurantId) {
        List<MenuCategory> result = new ArrayList<>();
        for (MenuCategory c : categories) {
            if (c.restaurantId.equals(restaurantId)) result.add(c);
        }
        return result;
    }

    public Optional<MenuCategory> findById(String id) {
        for (MenuCategory c : categories) {
            if (c.id.equals(id)) return Optional.of(c);
        }
        return Optional.empty();
    }

    public void save(MenuCategory c) {
        categories.add(c);
    }
}
