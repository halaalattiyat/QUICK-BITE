package com.quickbite.repository;

import com.quickbite.entity.Order;
import com.quickbite.entity.OrderItem;
import java.util.*;
import java.util.concurrent.*;

public class OrderRepository {
    private static final List<Order> orders = new CopyOnWriteArrayList<>();

    static {
        List<OrderItem> items1 = new ArrayList<>();
        items1.add(new OrderItem("oi-1", "ord-101", "m-1", "The Classic Cheeseburger", 2, 12.99, ""));
        items1.add(new OrderItem("oi-2", "ord-101", "m-3", "Crispy Garlic Truffle Fries", 1, 6.99, ""));
        items1.add(new OrderItem("oi-3", "ord-101", "m-4", "Salted Caramel Shake", 1, 5.99, ""));
        orders.add(new Order("ord-101", "u-1", "Alex Customer", "r-1", "Burger Bistro", "DELIVERED", 38.46, "123 Main Street, Suite 404, Metropolia", items1, "2026-07-02T12:00:00.000Z", "2026-07-02T12:45:00.000Z", "SUCCESS"));

        List<OrderItem> items2 = new ArrayList<>();
        items2.add(new OrderItem("oi-4", "ord-102", "m-5", "Spicy Tuna Roll", 1, 13.99, ""));
        items2.add(new OrderItem("oi-5", "ord-102", "m-7", "Tonkotsu Master Ramen", 1, 14.99, ""));
        orders.add(new Order("ord-102", "u-1", "Alex Customer", "r-2", "Sushi Master", "DELIVERED", 30.98, "123 Main Street, Suite 404, Metropolia", items2, "2026-07-03T12:00:00.000Z", "2026-07-03T12:35:00.000Z", "SUCCESS"));
    }

    public List<Order> findAll() {
        return orders;
    }

    public Optional<Order> findById(String id) {
        for (Order o : orders) {
            if (o.id.equals(id)) return Optional.of(o);
        }
        return Optional.empty();
    }

    public List<Order> findByCustomerId(String customerId) {
        List<Order> result = new ArrayList<>();
        for (Order o : orders) {
            if (o.customerId.equals(customerId)) result.add(o);
        }
        return result;
    }

    public List<Order> findByRestaurantId(String restaurantId) {
        List<Order> result = new ArrayList<>();
        for (Order o : orders) {
            if (o.restaurantId.equals(restaurantId)) result.add(o);
        }
        return result;
    }

    public void save(Order o) {
        orders.add(o);
    }
}
