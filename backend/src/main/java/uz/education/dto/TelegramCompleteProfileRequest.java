package uz.education.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request for /api/auth/telegram-complete-profile (deleted user reactivation or
 * new user).
 */
public record TelegramCompleteProfileRequest(
        @NotBlank String phone,
        @NotBlank String telegramId,
        String tgUserId,
        String tgUsername,
        String firstname,
        String lastname,
        String middlename,
        String gender,
        String email,
        String address,
        String birthDate,
        String phone1,
        String phone2) {
}
