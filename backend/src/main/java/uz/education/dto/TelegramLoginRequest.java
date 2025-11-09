package uz.education.dto;

import jakarta.validation.constraints.NotBlank;

public record TelegramLoginRequest(
    @NotBlank String phone,
    String telegramId,
    String firstName,
    String lastName
) {
}
