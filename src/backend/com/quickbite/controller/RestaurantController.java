package com.quickbite.controller;

import com.quickbite.entity.Restaurant;
import com.quickbite.entity.MenuCategory;
import com.quickbite.entity.MenuItem;
import com.quickbite.entity.Review;
import com.quickbite.entity.User;
import com.quickbite.entity.Order;
import com.quickbite.entity.OrderItem;
import com.quickbite.service.RestaurantService;
import com.quickbite.service.OrderService;
import com.quickbite.util.Utils;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.*;

public class RestaurantController extends BaseController {
    private final RestaurantService restaurantService;
    private final OrderService orderService;
    private final com.quickbite.repository.ReviewRepository reviewRepository;

    public RestaurantController(RestaurantService restaurantService, OrderService orderService, com.quickbite.repository.ReviewRepository reviewRepository) {
        this.restaurantService = restaurantService;
        this.orderService = orderService;
        this.reviewRepository = reviewRepository;
    }

    public void getAllRestaurants(HttpExchange exchange) throws IOException {
        List<Restaurant> restaurants = restaurantService.getActiveRestaurants();
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (Restaurant r : restaurants) {
            if (!first) sb.append(",");
            sb.append(r.toJsonWithRating(restaurantService.getAverageRating(r.id)));
            first = false;
        }
        sb.append("]");
        sendJson(exchange, 200, sb.toString());
    }

    public void getRestaurantDetails(HttpExchange exchange, String id) throws IOException {
        RestaurantService.RestaurantDetails details = restaurantService.getRestaurantDetails(id);
        if (details == null) {
            sendError(exchange, 404, "Restaurant not found.");
            return;
        }

        StringBuilder catsJson = new StringBuilder("[");
        boolean firstCat = true;
        for (MenuCategory c : details.categories) {
            if (!firstCat) catsJson.append(",");
            catsJson.append(c.toJson());
            firstCat = false;
        }
        catsJson.append("]");

        StringBuilder itemsJson = new StringBuilder("[");
        boolean firstItem = true;
        for (MenuItem m : details.items) {
            if (!firstItem) itemsJson.append(",");
            itemsJson.append(m.toJson());
            firstItem = false;
        }
        itemsJson.append("]");

        String fullJson = "{" +
                "\"restaurant\":" + details.restaurant.toJsonWithRating(details.rating) + "," +
                "\"categories\":" + catsJson.toString() + "," +
                "\"items\":" + itemsJson.toString() +
                "}";
        sendJson(exchange, 200, fullJson);
    }

    public void getRestaurantReviews(HttpExchange exchange, String id) throws IOException {
        List<Review> matched = reviewRepository.findByRestaurantId(id);
        matched.sort((a, b) -> b.createdAt.compareTo(a.createdAt));

        StringBuilder sb = new StringBuilder("{\"reviews\":[");
        boolean first = true;
        for (Review r : matched) {
            if (!first) sb.append(",");
            sb.append(r.toJson());
            first = false;
        }
        sb.append("],\"averageRating\":").append(restaurantService.getAverageRating(id)).append("}");
        sendJson(exchange, 200, sb.toString());
    }

    public void getReportsSales(HttpExchange exchange, User authUser, String restId) throws IOException {
        if (authUser.role.equals("CUSTOMER")) {
            sendError(exchange, 403, "Access forbidden. Insufficient permissions.");
            return;
        }

        double totalSales = 0;
        int orderCount = 0;
        Map<String, Integer> itemSales = new HashMap<>();
        Map<String, String> itemNames = new HashMap<>();

        Map<String, Double> last7Days = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            Calendar cal = Calendar.getInstance();
            cal.add(Calendar.DATE, -i);
            String dayName = new SimpleDateFormat("EEE", Locale.US).format(cal.getTime());
            last7Days.put(dayName, 0.0);
        }

        List<Order> orders = orderService.getRestaurantOrders(restId);
        for (Order o : orders) {
            if (o.paymentStatus.equals("SUCCESS")) {
                totalSales += o.totalAmount;
                orderCount++;

                for (OrderItem item : o.items) {
                    itemSales.put(item.menuItemId, itemSales.getOrDefault(item.menuItemId, 0) + item.quantity);
                    itemNames.put(item.menuItemId, item.name);
                }

                try {
                    SimpleDateFormat inputFormat = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
                    inputFormat.setTimeZone(TimeZone.getTimeZone("UTC"));
                    Date date = inputFormat.parse(o.createdAt);
                    String day = new SimpleDateFormat("EEE", Locale.US).format(date);
                    if (last7Days.containsKey(day)) {
                        last7Days.put(day, last7Days.get(day) + o.totalAmount);
                    }
                } catch (Exception ignored) {}
            }
        }

        List<Map.Entry<String, Integer>> list = new ArrayList<>(itemSales.entrySet());
        list.sort((a, b) -> b.getValue().compareTo(a.getValue()));
        StringBuilder popItems = new StringBuilder("[");
        int popCount = 0;
        for (Map.Entry<String, Integer> entry : list) {
            if (popCount >= 5) break;
            if (popCount > 0) popItems.append(",");
            popItems.append("{\"name\":\"").append(Utils.escape(itemNames.get(entry.getKey())))
                     .append("\",\"salesCount\":").append(entry.getValue()).append("}");
            popCount++;
        }
        popItems.append("]");

        StringBuilder salesDate = new StringBuilder("[");
        boolean firstDate = true;
        for (Map.Entry<String, Double> entry : last7Days.entrySet()) {
            if (!firstDate) salesDate.append(",");
            salesDate.append("{\"date\":\"").append(entry.getKey())
                     .append("\",\"amount\":").append(Math.round(entry.getValue() * 100.0) / 100.0).append("}");
            firstDate = false;
        }
        salesDate.append("]");

        String reportJson = "{" +
                "\"totalSales\":" + (Math.round(totalSales * 100.0) / 100.0) + "," +
                "\"orderCount\":" + orderCount + "," +
                "\"popularItems\":" + popItems.toString() + "," +
                "\"salesByDate\":" + salesDate.toString() +
                "}";
        sendJson(exchange, 200, reportJson);
    }
}
