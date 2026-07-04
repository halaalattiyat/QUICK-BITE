package com.quickbite.repository;

import com.quickbite.entity.User;
import java.util.*;
import java.util.concurrent.*;

public class UserRepository {
    private static final List<User> users = new CopyOnWriteArrayList<>();
    private static final Map<String, String> userPasswords = new ConcurrentHashMap<>();
    private static final Map<String, User> sessions = new ConcurrentHashMap<>();

    static {
        users.add(new User("u-1", "Alex Customer", "customer@quickbite.com", "+1 (555) 123-4567", "CUSTOMER", true, "2026-06-04T08:00:00.000Z"));
        users.add(new User("u-2", "Chef Mario (Bistro)", "manager@quickbite.com", "+1 (555) 987-6543", "RESTAURANT_MANAGER", true, "2026-05-04T08:00:00.000Z"));
        users.add(new User("u-3", "Sarah Admin", "admin@quickbite.com", "+1 (555) 000-1111", "ADMIN", true, "2026-04-04T08:00:00.000Z"));
        users.add(new User("u-4", "Kenji Sato (Sushi)", "sushi.manager@quickbite.com", "+1 (555) 444-5555", "RESTAURANT_MANAGER", true, "2026-05-19T08:00:00.000Z"));
        users.add(new User("u-5", "Giovanni Rossi (Pizza)", "pizza.manager@quickbite.com", "+1 (555) 777-8888", "RESTAURANT_MANAGER", true, "2026-05-24T08:00:00.000Z"));

        userPasswords.put("customer@quickbite.com", "password");
        userPasswords.put("manager@quickbite.com", "password");
        userPasswords.put("admin@quickbite.com", "password");
        userPasswords.put("sushi.manager@quickbite.com", "password");
        userPasswords.put("pizza.manager@quickbite.com", "password");

        sessions.put("mock-token-customer", users.get(0));
        sessions.put("mock-token-manager", users.get(1));
        sessions.put("mock-token-admin", users.get(2));
    }

    public List<User> findAll() {
        return users;
    }

    public Optional<User> findById(String id) {
        for (User u : users) {
            if (u.id.equals(id)) return Optional.of(u);
        }
        return Optional.empty();
    }

    public Optional<User> findByEmail(String email) {
        String emailLower = email.toLowerCase().trim();
        for (User u : users) {
            if (u.email.toLowerCase().equals(emailLower)) return Optional.of(u);
        }
        return Optional.empty();
    }

    public void save(User user) {
        users.add(user);
    }

    public String getPassword(String email) {
        return userPasswords.get(email.toLowerCase().trim());
    }

    public void setPassword(String email, String password) {
        userPasswords.put(email.toLowerCase().trim(), password);
    }

    public User findSession(String token) {
        return sessions.get(token);
    }

    public void createSession(String token, User user) {
        sessions.put(token, user);
    }
}
