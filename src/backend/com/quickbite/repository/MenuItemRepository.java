package com.quickbite.repository;

import com.quickbite.entity.MenuItem;
import java.util.*;
import java.util.concurrent.*;

public class MenuItemRepository {
    private static final List<MenuItem> menuItems = new CopyOnWriteArrayList<>();

    static {
        menuItems.add(new MenuItem("m-1", "c-1", "The Classic Cheeseburger", "Premium Angus beef patty, cheddar cheese, crisp lettuce, vine-ripened tomatoes, and house bistro sauce.", 12.99, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-2", "c-1", "Smokey BBQ Bacon Burger", "Double patty, crispy smoked bacon, sharp cheddar, caramelised onions, and tangy hickory barbecue sauce.", 15.49, "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-3", "c-2", "Crispy Garlic Truffle Fries", "Hand-cut Idaho potatoes tossed in premium truffle oil, freshly grated parmesan cheese, and parsley.", 6.99, "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-4", "c-3", "Salted Caramel Shake", "Artisanal vanilla bean ice cream blended with homemade sea salted caramel drizzle and whipped cream.", 5.99, "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-5", "c-4", "Spicy Tuna Roll", "Fresh yellowfin tuna, spicy mayo sauce, cucumber, green onion, and toasted sesame wrap.", 13.99, "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-6", "c-4", "Dragon Tempura Roll", "Crispy shrimp tempura, cucumber inside, topped with fresh avocado, premium unagi eel, and savory unagi sauce.", 16.99, "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-7", "c-5", "Tonkotsu Master Ramen", "Rich pork bone broth simmered for 24 hours, custom wheat noodles, pork chashu, soft nitamago egg, and bamboo shoots.", 14.99, "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-8", "c-6", "Margherita Semplice", "San Marzano tomatoes, fresh buffalo mozzarella, fragrant sweet basil, and a generous drizzle of extra virgin olive oil.", 11.99, "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-9", "c-6", "Spicy Diavola Pizza", "Fiery Calabrian salami, pepperoni, fresh mozzarella, tomato sauce, and homemade chili-infused honey.", 14.99, "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=400&auto=format&fit=crop&q=80", true));
        menuItems.add(new MenuItem("m-10", "c-7", "Wood-Fired Garlic Knots", "Freshly baked dough knots brushed with sweet garlic butter, garden herbs, and served with rich warm marinara dipping sauce.", 5.49, "https://images.unsplash.com/photo-1544982503-9f984c14501a?w=400&auto=format&fit=crop&q=80", true));
    }

    public List<MenuItem> findAll() {
        return menuItems;
    }

    public List<MenuItem> findByCategoryId(String categoryId) {
        List<MenuItem> result = new ArrayList<>();
        for (MenuItem m : menuItems) {
            if (m.categoryId.equals(categoryId)) result.add(m);
        }
        return result;
    }

    public Optional<MenuItem> findById(String id) {
        for (MenuItem m : menuItems) {
            if (m.id.equals(id)) return Optional.of(m);
        }
        return Optional.empty();
    }

    public void save(MenuItem m) {
        menuItems.add(m);
    }

    public void deleteById(String id) {
        menuItems.removeIf(item -> item.id.equals(id));
    }

    public void update(int index, MenuItem item) {
        if (index >= 0 && index < menuItems.size()) {
            menuItems.set(index, item);
        }
    }

    public int indexOf(MenuItem item) {
        return menuItems.indexOf(item);
    }
}
