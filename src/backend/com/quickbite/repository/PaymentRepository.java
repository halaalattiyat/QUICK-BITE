package com.quickbite.repository;

import com.quickbite.entity.Payment;
import java.util.*;
import java.util.concurrent.*;

public class PaymentRepository {
    private static final List<Payment> payments = new CopyOnWriteArrayList<>();

    static {
        payments.add(new Payment("pay-101", "ord-101", "Credit Card", "SUCCESS", 38.46, "2026-07-02T12:00:00.000Z"));
        payments.add(new Payment("pay-102", "ord-102", "Apple Pay", "SUCCESS", 30.98, "2026-07-03T12:00:00.000Z"));
    }

    public List<Payment> findAll() {
        return payments;
    }

    public void save(Payment p) {
        payments.add(p);
    }
}
