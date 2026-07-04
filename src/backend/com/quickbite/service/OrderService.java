package com.quickbite.service;

import com.quickbite.entity.Order;
import com.quickbite.entity.OrderItem;
import com.quickbite.entity.MenuItem;
import com.quickbite.entity.Restaurant;
import com.quickbite.entity.Notification;
import com.quickbite.entity.User;
import com.quickbite.repository.OrderRepository;
import com.quickbite.repository.MenuItemRepository;
import com.quickbite.repository.RestaurantRepository;
import com.quickbite.repository.NotificationRepository;
import com.quickbite.util.JsonHelper;
import com.quickbite.util.Utils;
import java.util.*;

public class OrderService {
    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final NotificationRepository notificationRepository;

    public OrderService(OrderRepository orderRepository,
                        MenuItemRepository menuItemRepository,
                        RestaurantRepository restaurantRepository,
                        NotificationRepository notificationRepository) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.notificationRepository = notificationRepository;
    }

    public Order getOrder(String id) {
        return orderRepository.findById(id).orElse(null);
    }

    public List<Order> getCustomerOrders(String customerId) {
        List<Order> list = orderRepository.findByCustomerId(customerId);
        list.sort((a, b) -> b.createdAt.compareTo(a.createdAt));
        return list;
    }

    public List<Order> getRestaurantOrders(String restaurantId) {
        List<Order> list = orderRepository.findByRestaurantId(restaurantId);
        list.sort((a, b) -> b.createdAt.compareTo(a.createdAt));
        return list;
    }

    public Order placeOrder(User authUser, String body) throws Exception {
        String restaurantId = JsonHelper.getStr(body, "restaurantId");
        String deliveryAddress = JsonHelper.getStr(body, "deliveryAddress");

        if (restaurantId == null || deliveryAddress == null) {
            throw new IllegalArgumentException("Restaurant and delivery address are required.");
        }

        Restaurant rest = restaurantRepository.findById(restaurantId).orElse(null);
        if (rest == null) {
            throw new NoSuchElementException("Restaurant not found.");
        }

        List<OrderItem> orderItems = new ArrayList<>();
        double calculatedTotal = 0;
        String orderId = "ord-" + (100 + orderRepository.findAll().size() + 1);

        int itemsIdx = body.indexOf("\"items\"");
        if (itemsIdx != -1) {
            int startArr = body.indexOf("[", itemsIdx);
            int endArr = body.indexOf("]", startArr);
            if (startArr != -1 && endArr != -1) {
                String arrContent = body.substring(startArr + 1, endArr);
                String[] tokens = arrContent.split("\\}\\s*,\\s*\\{");
                for (String token : tokens) {
                    String cToken = token;
                    if (!cToken.startsWith("{")) cToken = "{" + cToken;
                    if (!cToken.endsWith("}")) cToken = cToken + "}";
                    String mItemId = JsonHelper.getStr(cToken, "menuItemId");
                    String qtyStr = JsonHelper.getStr(cToken, "quantity");
                    String notes = JsonHelper.getStr(cToken, "notes");

                    if (mItemId != null && qtyStr != null) {
                        MenuItem mi = menuItemRepository.findById(mItemId).orElse(null);
                        if (mi == null) {
                            throw new IllegalArgumentException("Menu item with ID " + mItemId + " does not exist.");
                        }

                        if (!mi.isAvailable) {
                            throw new IllegalStateException("Menu item \"" + mi.name + "\" is currently sold out.");
                        }

                        int quantity = (int) Double.parseDouble(qtyStr.trim());
                        quantity = Math.max(1, quantity);
                        double itemCost = mi.price * quantity;
                        calculatedTotal += itemCost;

                        orderItems.add(new OrderItem(
                            "oi-" + (1000 + orderItems.size() + Math.floor(Math.random() * 9000)),
                            orderId, mi.id, mi.name, quantity, mi.price, notes == null ? "" : notes
                        ));
                    }
                }
            }
        }

        if (orderItems.isEmpty()) {
            throw new IllegalArgumentException("At least one food item is required to place an order.");
        }

        double subtotal = calculatedTotal;
        double deliveryFee = 2.50;
        double tax = Math.round((subtotal * 0.05) * 100.0) / 100.0;
        double finalTotal = Math.round((subtotal + deliveryFee + tax) * 100.0) / 100.0;

        Order newOrder = new Order(
            orderId, authUser.id, authUser.name, restaurantId, rest.name,
            "PLACED", finalTotal, deliveryAddress.trim(), orderItems,
            Utils.getNowIso(), Utils.getNowIso(), "PENDING"
        );
        orderRepository.save(newOrder);

        // Notifications
        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 1),
            authUser.id, "ORDER_STATUS",
            "Your order #" + orderId + " has been successfully placed at " + rest.name + "! Total: $" + String.format("%.2f", finalTotal) + ".",
            false, Utils.getNowIso()
        ));
        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            rest.ownerId, "NEW_ORDER",
            "You have a new order! Order #" + orderId + " has been placed for $" + String.format("%.2f", finalTotal) + " by " + authUser.name + ".",
            false, Utils.getNowIso()
        ));

        return newOrder;
    }

    public Order updateOrderStatus(String id, String status) throws Exception {
        Order ord = orderRepository.findById(id).orElse(null);
        if (ord == null) {
            throw new NoSuchElementException("Order not found.");
        }

        if (ord.status.equals("DELIVERED")) {
            throw new IllegalStateException("Cannot modify status of a completed and delivered order.");
        }

        ord.status = status;
        ord.updatedAt = Utils.getNowIso();

        String text;
        switch (status) {
            case "CONFIRMED": text = "Your order #" + id + " has been confirmed by the kitchen staff."; break;
            case "PREPARING": text = "Chef Mario is currently preparing your delicious meal for order #" + id + "!"; break;
            case "READY": text = "Great news! Your order #" + id + " is fully prepared and packed!"; break;
            case "DISPATCHED": text = "Your order #" + id + " is now out for delivery (on the way)!"; break;
            case "ARRIVED": text = "The delivery driver has arrived! Your order #" + id + " is at your door. Please receive it and approve delivery."; break;
            case "DELIVERED": text = "Vroom! Your order #" + id + " has been successfully delivered. Bon Appétit!"; break;
            case "CANCELLED": text = "Your order #" + id + " has been cancelled by the restaurant."; break;
            default: text = "Order #" + id + " status updated to " + status + ".";
        }

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 1),
            ord.customerId, "ORDER_STATUS", text, false, Utils.getNowIso()
        ));

        return ord;
    }

    public Order confirmReceipt(User authUser, String id) throws Exception {
        Order ord = orderRepository.findById(id).orElse(null);
        if (ord == null) {
            throw new NoSuchElementException("Order not found.");
        }

        if (!ord.customerId.equals(authUser.id)) {
            throw new IllegalStateException("You are not authorized to confirm receipt for this order.");
        }

        ord.status = "DELIVERED";
        ord.updatedAt = Utils.getNowIso();

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            ord.customerId, "ORDER_STATUS",
            "You have confirmed receipt of order #" + id + ". Please leave a review to share your feedback!",
            false, Utils.getNowIso()
        ));

        Restaurant r = restaurantRepository.findById(ord.restaurantId).orElse(null);
        if (r != null) {
            notificationRepository.save(new Notification(
                "not-" + (notificationRepository.findAll().size() + 101),
                r.ownerId, "ORDER_DELIVERED",
                "Customer " + authUser.name + " has confirmed delivery of Order #" + id + "!",
                false, Utils.getNowIso()
            ));
        }

        return ord;
    }
}
