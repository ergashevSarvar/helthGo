package uz.education.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.education.dto.ApiResponse;
import uz.education.dto.DoctorStatisticsResponse;
import uz.education.dto.UserUpdateRequest;
import uz.education.entity.User;
import uz.education.services.UserService;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@CrossOrigin(origins = { "*" }, allowCredentials = "false")
public class UserController {

    private final UserService userService;

    @PostMapping("/userById")
    public ResponseEntity<ApiResponse<User>> getUserById(@RequestBody Map<String, String> request) {
        try {
            String userId = request.get("userId");
            if (userId == null || userId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "Foydalanuvchi ID kiritilishi shart"));
            }

            Optional<User> userOpt = userService.findByUserId(userId);
            if (userOpt.isPresent()) {
                return ResponseEntity
                        .ok(ApiResponse.success(userOpt.get(), "Foydalanuvchi ma'lumotlari muvaffaqiyatli olindi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(2, "Foydalanuvchi topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(3, "Foydalanuvchi ma'lumotlarini olishda xatolik yuz berdi"));
        }
    }

    @PostMapping(value = "/saveUser", consumes = { "multipart/form-data" })
    public ResponseEntity<ApiResponse<User>> saveUser(
            @RequestPart(value = "user") String userJson,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        try {
            // Parse JSON string to User object
            com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
            objectMapper.configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES,
                    false);
            User user = objectMapper.readValue(userJson, User.class);

            if (user == null) {
                return ResponseEntity.ok(ApiResponse.error(4, "Foydalanuvchi ma'lumotlari kiritilishi shart"));
            }
            // Normalize birthDate
            if (user.getBirthDate() != null) {
                user.setBirthDate(uz.education.util.DateUtils.normalizeDate(user.getBirthDate()));
            }

            // If passwordOpen is provided but password is not, copy passwordOpen to
            // password
            // This handles the case when frontend sends passwordOpen instead of password
            if ((user.getPassword() == null || user.getPassword().trim().isEmpty())
                    && user.getPasswordOpen() != null && !user.getPasswordOpen().trim().isEmpty()) {
                user.setPassword(user.getPasswordOpen());
            }

            User savedUser;
            if (photo != null && !photo.isEmpty()) {
                // Save with photo
                savedUser = userService.saveUserWithPhoto(user, photo);
            } else {
                // Save without photo (photo field in user object will be preserved if not null)
                savedUser = userService.saveUser(user);
            }

            return ResponseEntity
                    .ok(ApiResponse.success(savedUser, "Foydalanuvchi ma'lumotlari muvaffaqiyatli saqlandi"));
        } catch (Exception e) {
            System.err.println("Save user error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok(ApiResponse.error(5,
                    "Foydalanuvchi ma'lumotlarini saqlashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody UserUpdateRequest request,
            Authentication authentication) {
        System.out.println("=== Profile Update Request ===");
        System.out.println("Authentication object: " + authentication);
        System.out.println("Request data: " + request);

        try {
            if (authentication == null || authentication.getPrincipal() == null) {
                System.out.println("ERROR: Authentication is null or principal is null!");
                return ResponseEntity.status(401)
                        .body(ApiResponse.error(401, "Токен топилмади. Илтимос, қайта кириң."));
            }

            User currentUser = (User) authentication.getPrincipal();
            System.out.println("Current user ID: " + (currentUser != null ? currentUser.getId() : "NULL"));

            if (currentUser == null || currentUser.getId() == null) {
                System.out.println("ERROR: Current user is null or ID is null!");
                return ResponseEntity.status(401).body(ApiResponse.error(401, "Фойдаланувчи топилмади."));
            }

            System.out.println("Updating profile for user: " + currentUser.getId());
            User updatedUser = userService.updateUserProfile(currentUser.getId(), request);
            System.out.println("Profile updated successfully!");
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            System.err.println("Profile update error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(400)
                    .body(ApiResponse.error(400, "Профиль янгиланишида хатолик: " + e.getMessage()));
        } catch (Exception e) {
            System.err.println("Profile update error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "Профиль янгиланишида хатолик: " + e.getMessage()));
        }
    }

    @PostMapping("/update-fio")
    public ResponseEntity<ApiResponse<User>> updatePatientFio(@RequestBody Map<String, String> request) {
        try {
            String userId = request.get("userId");
            if (userId == null || userId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "Foydalanuvchi ID kiritilishi shart"));
            }

            String firstname = request.get("firstname");
            String lastname = request.get("lastname");
            String middlename = request.get("middlename");

            Optional<User> userOpt = userService.findByUserId(userId);
            if (!userOpt.isPresent()) {
                return ResponseEntity.ok(ApiResponse.error(2, "Foydalanuvchi topilmadi"));
            }

            User user = userOpt.get();
            if (firstname != null)
                user.setFirstname(firstname.trim());
            if (lastname != null)
                user.setLastname(lastname.trim());
            if (middlename != null)
                user.setMiddlename(middlename.trim());

            User updatedUser = userService.updateUserFioOnly(user);
            return ResponseEntity.ok(ApiResponse.success(updatedUser, "Bemor FIO muvaffaqiyatli saqlandi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(3, "Bemor FIO saqlashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            // Convert photos to base64 for all users
            List<User> responseUsers = users.stream()
                    .map(user -> userService.createResponseUserForList(user))
                    .toList();

            return ResponseEntity
                    .ok(ApiResponse.success(responseUsers, "Barcha foydalanuvchilar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get all users error: " + e.getMessage());
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Foydalanuvchilarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getAllUsers")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsersLegacy() {
        try {
            List<User> users = userService.getAllUsers();
            // Convert photos to base64 for all users
            List<User> responseUsers = users.stream()
                    .map(user -> userService.createResponseUserForList(user))
                    .toList();

            return ResponseEntity
                    .ok(ApiResponse.success(responseUsers, "Barcha foydalanuvchilar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get all users error: " + e.getMessage());
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Foydalanuvchilarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getDoctorStatistics")
    public ResponseEntity<ApiResponse<List<DoctorStatisticsResponse>>> getDoctorStatistics() {
        try {
            List<DoctorStatisticsResponse> statistics = userService.getDoctorStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics, "Shifokorlar statistikasi muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get doctor statistics error: " + e.getMessage());
            return ResponseEntity.ok(
                    ApiResponse.error(1, "Shifokorlar statistikasini olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }
}