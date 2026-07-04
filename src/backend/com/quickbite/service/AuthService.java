package com.quickbite.service;

import com.quickbite.entity.User;
import com.quickbite.repository.UserRepository;
import com.quickbite.util.Utils;
import java.util.Optional;

public class AuthService {
    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public static class AuthResult {
        public String token;
        public User user;
        public AuthResult(String token, User user) {
            this.token = token;
            this.user = user;
        }
    }

    public AuthResult register(String name, String email, String password, String phone, String role) throws Exception {
        String emailLower = email.toLowerCase().trim();
        Optional<User> existing = userRepository.findByEmail(emailLower);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("A user with this email already exists.");
        }

        User newUser = new User(
            "u-" + (userRepository.findAll().size() + 1),
            name.trim(),
            emailLower,
            phone.trim(),
            role == null ? "CUSTOMER" : role,
            true,
            Utils.getNowIso()
        );
        userRepository.save(newUser);
        userRepository.setPassword(emailLower, password);

        String token = "mock-token-" + newUser.id + "-" + System.currentTimeMillis();
        userRepository.createSession(token, newUser);

        return new AuthResult(token, newUser);
    }

    public AuthResult login(String email, String password) throws Exception {
        String emailLower = email.toLowerCase().trim();
        Optional<User> userOpt = userRepository.findByEmail(emailLower);
        if (!userOpt.isPresent()) {
            throw new IllegalArgumentException("Invalid email or password credentials.");
        }

        User user = userOpt.get();
        String storedPassword = userRepository.getPassword(emailLower);
        if (storedPassword == null || !storedPassword.equals(password)) {
            throw new IllegalArgumentException("Invalid email or password credentials.");
        }

        if (!user.isActive) {
            throw new IllegalStateException("Your account has been deactivated. Please contact support.");
        }

        String token = "mock-token-" + user.id + "-" + System.currentTimeMillis();
        if (emailLower.equals("customer@quickbite.com")) token = "mock-token-customer";
        if (emailLower.equals("manager@quickbite.com")) token = "mock-token-manager";
        if (emailLower.equals("admin@quickbite.com")) token = "mock-token-admin";

        userRepository.createSession(token, user);

        return new AuthResult(token, user);
    }

    public User authenticate(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        String token = authHeader.substring(7);
        return userRepository.findSession(token);
    }
}
