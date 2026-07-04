package com.quickbite.entity;

import com.quickbite.util.Utils;

public class MenuItem {
    public String id;
    public String categoryId;
    public String name;
    public String description;
    public double price;
    public String imageUrl;
    public boolean isAvailable;

    public MenuItem(String id, String categoryId, String name, String description, double price, String imageUrl, boolean isAvailable) {
        this.id = id;
        this.categoryId = categoryId;
        this.name = name;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
        this.isAvailable = isAvailable;
    }

    public String toJson() {
        return "{" +
                "\"id\":\"" + Utils.escape(id) + "\"," +
                "\"categoryId\":\"" + Utils.escape(categoryId) + "\"," +
                "\"name\":\"" + Utils.escape(name) + "\"," +
                "\"description\":\"" + Utils.escape(description) + "\"," +
                "\"price\":" + price + "," +
                "\"imageUrl\":\"" + Utils.escape(imageUrl) + "\"," +
                "\"isAvailable\":" + isAvailable +
                "}";
    }
}
