package uz.education.dto;

import uz.education.entity.User;

/**
 * Response for /api/auth/telegram-login.
 * Either success (token, fullName, user) or profileRequired (phone, telegramId) when user is deleted.
 */
public record TelegramLoginResponse(
    String token,
    String fullName,
    User user,
    Boolean profileRequired,
    String phone,
    String telegramId
) {
    public static TelegramLoginResponse success(String token, String fullName, User user) {
        return new TelegramLoginResponse(token, fullName, user, false, null, null);
    }

    public static TelegramLoginResponse profileRequired(String phone, String telegramId) {
        return new TelegramLoginResponse(null, null, null, true, phone, telegramId);
    }
}
