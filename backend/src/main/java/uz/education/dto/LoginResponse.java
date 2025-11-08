// src/main/java/uz/education/dto/LoginResponse.java
package uz.education.dto;

import uz.education.entity.User;

public record LoginResponse(String token, String fullName, User user) {}