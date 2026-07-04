package com.quickbite.service;

import com.quickbite.entity.User;
import com.quickbite.entity.Restaurant;
import com.quickbite.entity.Order;
import com.quickbite.entity.AdminSettings;
import com.quickbite.repository.UserRepository;
import com.quickbite.repository.RestaurantRepository;
import com.quickbite.repository.OrderRepository;
import com.quickbite.repository.AdminSettingsRepository;
import java.util.*;

public class AdminService {
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;
    private final AdminSettingsRepository settingsRepository;

    public AdminService(UserRepository userRepository,
                        RestaurantRepository restaurantRepository,
                        OrderRepository orderRepository,
                        AdminSettingsRepository settingsRepository) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.orderRepository = orderRepository;
        this.settingsRepository = settingsRepository;
    }

    public List<User> getFilteredUsers(String search, String role) {
        List<User> matched = new ArrayList<>();
        String searchLower = search != null ? search.toLowerCase().trim() : null;
        for (User u : userRepository.findAll()) {
            boolean matches = true;
            if (searchLower != null) {
                matches = u.name.toLowerCase().contains(searchLower) || u.email.toLowerCase().contains(searchLower);
            }
            if (role != null) {
                matches = matches && u.role.equals(role);
            }
            if (matches) {
                matched.add(u);
            }
        }
        return matched;
    }

    public User toggleUserStatus(String id, boolean isActive) throws Exception {
        if (id.equals("u-3")) {
            throw new IllegalArgumentException("Cannot deactivate the master admin account.");
        }
        User u = userRepository.findById(id).orElse(null);
        if (u == null) {
            throw new NoSuchElementException("User account not found.");
        }
        u.isActive = isActive;
        return u;
    }

    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    public Restaurant toggleRestaurantStatus(String id, boolean isActive) {
        Restaurant r = restaurantRepository.findById(id).orElse(null);
        if (r == null) {
            throw new NoSuchElementException("Restaurant registry not found.");
        }
        r.isActive = isActive;
        return r;
    }

    public AdminSettings getSettings() {
        return settingsRepository.getSettings();
    }

    public AdminSettings updateSettings(Double baseRate, Double commRate, Double taxRate, Boolean allowGuest, Boolean maint) {
        AdminSettings settings = settingsRepository.getSettings();
        if (baseRate != null) settings.deliveryBaseRate = baseRate;
        if (commRate != null) settings.platformCommissionRate = commRate;
        if (taxRate != null) settings.taxRate = taxRate;
        if (allowGuest != null) settings.allowGuestCheckouts = allowGuest;
        if (maint != null) settings.maintenanceMode = maint;
        return settings;
    }

    public static class AdminStats {
        public int userCount;
        public int restaurantCount;
        public int orderCount;
        public double totalSales;

        public AdminStats(int userCount, int restaurantCount, int orderCount, double totalSales) {
            this.userCount = userCount;
            this.restaurantCount = restaurantCount;
            this.orderCount = orderCount;
            this.totalSales = totalSales;
        }
    }

    public AdminStats getStats() {
        double totalEarnings = 0;
        for (Order o : orderRepository.findAll()) {
            if (o.paymentStatus.equals("SUCCESS")) {
                totalEarnings += o.totalAmount;
            }
        }
        totalEarnings = Math.round(totalEarnings * 100.0) / 100.0;
        return new AdminStats(
            userRepository.findAll().size(),
            restaurantRepository.findAll().size(),
            orderRepository.findAll().size(),
            totalEarnings
        );
    }
}
