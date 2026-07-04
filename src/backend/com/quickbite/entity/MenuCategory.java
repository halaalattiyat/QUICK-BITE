package com.quickbite.entity;

import com.quickbite.util.Utils;

public class MenuCategory {
    public String id;
    public String restaurantId;
    public String name;

    public MenuCategory(String id, String restaurantId, String name) {
        this.id = id;
        this.restaurantId = restaurantId;
        this.name = name;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"restaurantId\":\"" + Utils.escape(restaurantId) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"" +
                "}";
    }
}
