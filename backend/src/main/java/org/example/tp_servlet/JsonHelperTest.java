package org.example.tp_servlet;

public class JsonHelperTest {
    public static void main(String[] args) {
        String json = "{\"username\":\"admin\",\"password\":\"admin\"}";
        System.out.println("Username: " + JsonHelper.getField(json, "username"));
        System.out.println("Password: " + JsonHelper.getField(json, "password"));
    }
}
