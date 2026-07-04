package com.quickbite.repository;

import com.quickbite.entity.AdminSettings;

public class AdminSettingsRepository {
    private static final AdminSettings adminSettings = new AdminSettings();

    public AdminSettings getSettings() {
        return adminSettings;
    }
}
