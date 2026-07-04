package com.quickbite.service;

import com.quickbite.entity.Order;
import com.quickbite.entity.Payment;
import com.quickbite.entity.Notification;
import com.quickbite.repository.PaymentRepository;
import com.quickbite.repository.OrderRepository;
import com.quickbite.repository.NotificationRepository;
import com.quickbite.util.Utils;
import java.util.NoSuchElementException;

public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final NotificationRepository notificationRepository;

    public PaymentService(PaymentRepository paymentRepository,
                          OrderRepository orderRepository,
                          NotificationRepository notificationRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.notificationRepository = notificationRepository;
    }

    public static class PaymentResult {
        public Payment payment;
        public Order order;
        public PaymentResult(Payment payment, Order order) {
            this.payment = payment;
            this.order = order;
        }
    }

    public PaymentResult recordMockPayment(String orderId, String method) throws Exception {
        Order ord = orderRepository.findById(orderId).orElse(null);
        if (ord == null) {
            throw new NoSuchElementException("Order not found.");
        }

        if (ord.paymentStatus.equals("SUCCESS")) {
            throw new IllegalStateException("Order has already been successfully paid.");
        }

        Payment pay = new Payment(
            "pay-" + (100 + paymentRepository.findAll().size() + 1),
            orderId, method, "SUCCESS", ord.totalAmount, Utils.getNowIso()
        );
        paymentRepository.save(pay);

        ord.paymentStatus = "SUCCESS";
        ord.status = "CONFIRMED";
        ord.updatedAt = Utils.getNowIso();

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 1),
            ord.customerId, "PAYMENT",
            "Payment of $" + String.format("%.2f", ord.totalAmount) + " successful via " + method + ". Cooking has started!",
            false, Utils.getNowIso()
        ));

        return new PaymentResult(pay, ord);
    }
}
