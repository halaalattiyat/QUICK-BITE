package com.quickbite.util;

public class JsonHelper {
    public static String getStr(String json, String key) {
        if (json == null) return null;
        String searchStr = "\"" + key + "\"";
        int keyIdx = json.indexOf(searchStr);
        if (keyIdx == -1) return null;
        int startColon = json.indexOf(":", keyIdx);
        if (startColon == -1) return null;
        int startVal = startColon + 1;
        while (startVal < json.length() && (Character.isWhitespace(json.charAt(startVal)) || json.charAt(startVal) == ':')) {
            startVal++;
        }
        if (startVal >= json.length()) return null;
        if (json.charAt(startVal) == '"') {
            int endVal = json.indexOf("\"", startVal + 1);
            if (endVal == -1) return null;
            return json.substring(startVal + 1, endVal);
        } else {
            int endVal = startVal;
            while (endVal < json.length() && json.charAt(endVal) != ',' && json.charAt(endVal) != '}' && json.charAt(endVal) != ']') {
                endVal++;
            }
            return json.substring(startVal, endVal).trim();
        }
    }

    public static Boolean getBool(String json, String key) {
        String val = getStr(json, key);
        if (val == null) return null;
        return val.trim().equalsIgnoreCase("true");
    }
}
