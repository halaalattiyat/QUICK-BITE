package com.quickbite;

import com.quickbite.controller.*;
import com.quickbite.repository.*;
import com.quickbite.service.*;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

public class BackendApplication {
    private static final int PORT = 3000;

    public static void main(String[] args) throws Exception {
        System.out.println("[QuickBite] Initializing Java Spring Boot architecture...");

        // 1. Repositories
        UserRepository userRepository = new UserRepository();
        RestaurantRepository restaurantRepository = new RestaurantRepository();
        MenuCategoryRepository categoryRepository = new MenuCategoryRepository();
        MenuItemRepository menuItemRepository = new MenuItemRepository();
        OrderRepository orderRepository = new OrderRepository();
        PaymentRepository paymentRepository = new PaymentRepository();
        ReviewRepository reviewRepository = new ReviewRepository();
        NotificationRepository notificationRepository = new NotificationRepository();
        MenuChangeRequestRepository requestRepository = new MenuChangeRequestRepository();
        AdminSettingsRepository settingsRepository = new AdminSettingsRepository();

        // 2. Services
        AuthService authService = new AuthService(userRepository);
        RestaurantService restaurantService = new RestaurantService(
            restaurantRepository, categoryRepository, menuItemRepository, reviewRepository
        );
        OrderService orderService = new OrderService(
            orderRepository, menuItemRepository, restaurantRepository, notificationRepository
        );
        PaymentService paymentService = new PaymentService(
            paymentRepository, orderRepository, notificationRepository
        );
        ReviewService reviewService = new ReviewService(
            reviewRepository, orderRepository
        );
        NotificationService notificationService = new NotificationService(
            notificationRepository
        );
        MenuChangeRequestService requestService = new MenuChangeRequestService(
            requestRepository, menuItemRepository, categoryRepository, notificationRepository, restaurantRepository
        );
        AdminService adminService = new AdminService(
            userRepository, restaurantRepository, orderRepository, settingsRepository
        );

        // 3. Controllers
        AuthController authController = new AuthController(authService);
        RestaurantController restaurantController = new RestaurantController(
            restaurantService, orderService, reviewRepository
        );
        OrderController orderController = new OrderController(orderService);
        PaymentController paymentController = new PaymentController(paymentService);
        ReviewController reviewController = new ReviewController(reviewService);
        NotificationController notificationController = new NotificationController(notificationService);
        MenuChangeRequestController requestController = new MenuChangeRequestController(requestService);
        AdminController adminController = new AdminController(adminService);

        // 4. Front Controller: DispatcherServlet
        DispatcherServlet dispatcherServlet = new DispatcherServlet(
            authService, authController, restaurantController, orderController,
            paymentController, reviewController, notificationController,
            requestController, adminController
        );

        // 5. Embedded HTTP Server
        HttpServer server = HttpServer.create(new InetSocketAddress("0.0.0.0", PORT), 0);
        server.createContext("/api", dispatcherServlet);
        server.createContext("/", new StaticFileHandler());
        server.setExecutor(Executors.newCachedThreadPool());

        System.out.println("[QuickBite] Bootstrapped components successfully.");
        System.out.println("[QuickBite] Listening on http://0.0.0.0:" + PORT);
        server.start();
    }
}
