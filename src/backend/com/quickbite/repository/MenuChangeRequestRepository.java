package com.quickbite.repository;

import com.quickbite.entity.MenuChangeRequest;
import java.util.*;
import java.util.concurrent.*;

public class MenuChangeRequestRepository {
    private static final List<MenuChangeRequest> menuChangeRequests = new CopyOnWriteArrayList<>();

    public List<MenuChangeRequest> findAll() {
        return menuChangeRequests;
    }

    public Optional<MenuChangeRequest> findById(String id) {
        for (MenuChangeRequest r : menuChangeRequests) {
            if (r.id.equals(id)) return Optional.of(r);
        }
        return Optional.empty();
    }

    public void save(MenuChangeRequest r) {
        menuChangeRequests.add(r);
    }
}
