package com.quickbite.service;

import com.quickbite.entity.MenuChangeRequest;
import com.quickbite.entity.MenuItem;
import com.quickbite.entity.MenuCategory;
import com.quickbite.entity.Notification;
import com.quickbite.entity.Restaurant;
import com.quickbite.entity.User;
import com.quickbite.repository.MenuChangeRequestRepository;
import com.quickbite.repository.MenuItemRepository;
import com.quickbite.repository.MenuCategoryRepository;
import com.quickbite.repository.NotificationRepository;
import com.quickbite.repository.RestaurantRepository;
import com.quickbite.util.Utils;
import java.util.*;

public class MenuChangeRequestService {
    private final MenuChangeRequestRepository requestRepository;
    private final MenuItemRepository menuItemRepository;
    private final MenuCategoryRepository categoryRepository;
    private final NotificationRepository notificationRepository;
    private final RestaurantRepository restaurantRepository;

    public MenuChangeRequestService(MenuChangeRequestRepository requestRepository,
                                    MenuItemRepository menuItemRepository,
                                    MenuCategoryRepository categoryRepository,
                                    NotificationRepository notificationRepository,
                                    RestaurantRepository restaurantRepository) {
        this.requestRepository = requestRepository;
        this.menuItemRepository = menuItemRepository;
        this.categoryRepository = categoryRepository;
        this.notificationRepository = notificationRepository;
        this.restaurantRepository = restaurantRepository;
    }

    public List<MenuChangeRequest> getRequestsForUser(User authUser) {
        List<MenuChangeRequest> all = requestRepository.findAll();
        if (authUser.role.equals("ADMIN")) {
            return all;
        }

        List<String> ownedRestIds = new ArrayList<>();
        for (Restaurant r : restaurantRepository.findAll()) {
            if (r.ownerId.equals(authUser.id)) {
                ownedRestIds.add(r.id);
            }
        }

        List<MenuChangeRequest> filtered = new ArrayList<>();
        for (MenuChangeRequest req : all) {
            if (ownedRestIds.contains(req.restaurantId)) {
                filtered.add(req);
            }
        }
        return filtered;
    }

    public MenuChangeRequest approveRequest(String id, String comment) throws Exception {
        MenuChangeRequest request = requestRepository.findById(id).orElse(null);
        if (request == null) {
            throw new NoSuchElementException("Request not found.");
        }

        if (!request.status.equals("PENDING")) {
            throw new IllegalStateException("Request is already " + request.status + ".");
        }

        // Apply change
        if (request.itemType.equals("ITEM")) {
            if (request.action.equals("CREATE")) {
                MenuItem newItem = new MenuItem(
                    "m-" + (menuItemRepository.findAll().size() + 100 + (int)(Math.random() * 1000)),
                    request.categoryId, request.name, request.description, request.price, request.imageUrl, request.isAvailable
                );
                menuItemRepository.save(newItem);
            } else if (request.action.equals("UPDATE")) {
                List<MenuItem> items = menuItemRepository.findAll();
                for (int i = 0; i < items.size(); i++) {
                    if (items.get(i).id.equals(request.itemId)) {
                        MenuItem old = items.get(i);
                        MenuItem updated = new MenuItem(
                            old.id,
                            request.categoryId != null ? request.categoryId : old.categoryId,
                            request.name != null ? request.name : old.name,
                            request.description != null ? request.description : old.description,
                            request.price != 0 ? request.price : old.price,
                            request.imageUrl != null ? request.imageUrl : old.imageUrl,
                            request.isAvailable
                        );
                        menuItemRepository.update(i, updated);
                        break;
                    }
                }
            } else if (request.action.equals("DELETE")) {
                menuItemRepository.deleteById(request.itemId);
            }
        } else if (request.itemType.equals("CATEGORY")) {
            if (request.action.equals("CREATE")) {
                categoryRepository.save(new MenuCategory(
                    "c-" + (categoryRepository.findAll().size() + 100 + (int)(Math.random() * 1000)),
                    request.restaurantId, request.name
                ));
            }
        }

        request.status = "APPROVED";
        request.reviewedAt = Utils.getNowIso();
        request.reviewComment = comment == null ? "Approved by Admin Sarah." : comment;

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            request.requesterId, "MENU_APPROVAL",
            "Your request to " + request.action.toLowerCase() + " " + request.itemType.toLowerCase() + " \"" + request.name + "\" was APPROVED by the Admin.",
            false, Utils.getNowIso()
        ));

        return request;
    }

    public MenuChangeRequest rejectRequest(String id, String comment) throws Exception {
        MenuChangeRequest request = requestRepository.findById(id).orElse(null);
        if (request == null) {
            throw new NoSuchElementException("Request not found.");
        }

        if (!request.status.equals("PENDING")) {
            throw new IllegalStateException("Request is already " + request.status + ".");
        }

        request.status = "REJECTED";
        request.reviewedAt = Utils.getNowIso();
        request.reviewComment = comment == null ? "No feedback provided." : comment;

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            request.requesterId, "MENU_APPROVAL",
            "Your request to " + request.action.toLowerCase() + " " + request.itemType.toLowerCase() + " \"" + request.name + "\" was REJECTED by the Admin. " +
            (comment != null ? "Reason: " + comment : ""),
            false, Utils.getNowIso()
        ));

        return request;
    }

    public MenuChangeRequest createItemRequest(User authUser, String categoryId, String name, String description, double price, Boolean isAvailable) {
        MenuCategory cat = categoryRepository.findById(categoryId).orElse(null);
        if (cat == null) {
            throw new NoSuchElementException("Menu Category not found.");
        }

        Restaurant rest = restaurantRepository.findById(cat.restaurantId).orElse(null);
        if (rest == null) {
            throw new NoSuchElementException("Restaurant associated with category not found.");
        }

        MenuChangeRequest req = new MenuChangeRequest(
            "mcr-" + (requestRepository.findAll().size() + 101),
            rest.id, rest.name, authUser.id, authUser.name, "CREATE", "ITEM", null, categoryId, name.trim(),
            description == null ? "" : description.trim(), price,
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80",
            isAvailable == null || isAvailable, "PENDING", Utils.getNowIso()
        );
        requestRepository.save(req);

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            "u-3", "MENU_APPROVAL",
            "New menu item creation request for \"" + name + "\" from \"" + rest.name + "\" is pending approval.",
            false, Utils.getNowIso()
        ));

        return req;
    }

    public MenuChangeRequest updateItemRequest(User authUser, String itemId, String categoryId, String name, String description, Double price, Boolean isAvailable) {
        MenuItem item = menuItemRepository.findById(itemId).orElse(null);
        if (item == null) {
            throw new NoSuchElementException("Menu item not found.");
        }

        MenuCategory cat = categoryRepository.findById(categoryId != null ? categoryId : item.categoryId).orElse(null);
        if (cat == null) {
            throw new NoSuchElementException("Menu Category not found.");
        }

        Restaurant rest = restaurantRepository.findById(cat.restaurantId).orElse(null);
        if (rest == null) {
            throw new NoSuchElementException("Restaurant associated with category not found.");
        }

        double finalPrice = price != null ? price : item.price;

        MenuChangeRequest req = new MenuChangeRequest(
            "mcr-" + (requestRepository.findAll().size() + 101),
            rest.id, rest.name, authUser.id, authUser.name, "UPDATE", "ITEM", itemId, cat.id,
            name != null ? name.trim() : item.name,
            description != null ? description.trim() : item.description, finalPrice,
            item.imageUrl, isAvailable != null ? isAvailable : item.isAvailable, "PENDING", Utils.getNowIso()
        );
        requestRepository.save(req);

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            "u-3", "MENU_APPROVAL",
            "Menu update request for \"" + item.name + "\" from \"" + rest.name + "\" is pending approval.",
            false, Utils.getNowIso()
        ));

        return req;
    }

    public MenuChangeRequest deleteItemRequest(User authUser, String itemId) {
        MenuItem item = menuItemRepository.findById(itemId).orElse(null);
        if (item == null) {
            throw new NoSuchElementException("Menu item not found.");
        }

        MenuCategory cat = categoryRepository.findById(item.categoryId).orElse(null);
        Restaurant rest = null;
        if (cat != null) {
            rest = restaurantRepository.findById(cat.restaurantId).orElse(null);
        }

        String restId = rest != null ? rest.id : "r-1";
        String restName = rest != null ? rest.name : "Restaurant";

        MenuChangeRequest req = new MenuChangeRequest(
            "mcr-" + (requestRepository.findAll().size() + 101),
            restId, restName, authUser.id, authUser.name, "DELETE", "ITEM", itemId, null, item.name,
            "", 0, "", false, "PENDING", Utils.getNowIso()
        );
        requestRepository.save(req);

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            "u-3", "MENU_APPROVAL",
            "Menu item deletion request for \"" + item.name + "\" from \"" + restName + "\" is pending approval.",
            false, Utils.getNowIso()
        ));

        return req;
    }

    public MenuChangeRequest createCategoryRequest(User authUser, String restaurantId, String name) {
        Restaurant rest = restaurantRepository.findById(restaurantId).orElse(null);
        if (rest == null) {
            throw new NoSuchElementException("Restaurant not found.");
        }

        MenuChangeRequest req = new MenuChangeRequest(
            "mcr-" + (requestRepository.findAll().size() + 101),
            restaurantId, rest.name, authUser.id, authUser.name, "CREATE", "CATEGORY", null, null, name.trim(),
            "", 0, "", true, "PENDING", Utils.getNowIso()
        );
        requestRepository.save(req);

        notificationRepository.save(new Notification(
            "not-" + (notificationRepository.findAll().size() + 101),
            "u-3", "MENU_APPROVAL",
            "New menu category creation request \"" + name + "\" from \"" + rest.name + "\" is pending approval.",
            false, Utils.getNowIso()
        ));

        return req;
    }
}
