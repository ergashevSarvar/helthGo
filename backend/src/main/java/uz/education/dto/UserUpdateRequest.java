package uz.education.dto;

public record UserUpdateRequest(
                String firstname,
                String lastname,
                String middlename,
                String phone,
                String email,
                String address,
                String gender,
                String birthDate,
                String phone1,
                String phone2,
                String themeMode,
                String themeId,
                String sidebarExpanded,
                String telegramId,
                String tgUserId,
                String tgUsername) {
}
