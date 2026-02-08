package uz.education.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.education.config.JwtConfig;
import uz.education.dto.LoginRequest;
import uz.education.dto.LoginResponse;
import uz.education.dto.TelegramCompleteProfileRequest;
import uz.education.dto.TelegramLoginRequest;
import uz.education.dto.TelegramLoginResponse;
import uz.education.entity.User;
import uz.education.exception.UserDeletedException;
import uz.education.services.UserService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = { "*" }, allowCredentials = "false")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtConfig jwtConfig;
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        System.out.println("Login attempt for user: " + request.login()); // Debug log
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.login(), request.password()));

            User user = (User) userService.loadUserByUsername(request.login());
            String token = jwtConfig.generateToken(user);

            String fullName = user.getFirstname() + " " + user.getLastname();
            System.out.println("Login successful for user: " + request.login()); // Debug log
            return ResponseEntity.ok(new LoginResponse(token, fullName, user));

        } catch (Exception e) {
            System.err.println("Auth failed for user " + request.login() + ": " + e.getMessage()); // Enhanced error log
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LoginResponse(null, "Invalid credentials", null));
        }
    }

    @PostMapping("/telegram-login")
    public ResponseEntity<TelegramLoginResponse> telegramLogin(@Valid @RequestBody TelegramLoginRequest request) {
        System.out.println("Telegram login attempt for phone: " + request.phone());

        try {
            // Clean phone number
            String cleanPhone = request.phone().replaceAll("[^0-9]", "");
            String password = cleanPhone + "*"; // Phone + * as password

            // Authenticate or register user via Telegram (throws UserDeletedException if
            // user is deleted)
            User user = userService.authenticateOrRegisterTelegramUser(
                    request.phone(),
                    request.telegramId(),
                    request.firstName(),
                    request.lastName());

            // Reload user from database to ensure we have the latest password
            user = (User) userService.loadUserByUsername(cleanPhone);

            // Authenticate through Spring Security to verify password and get proper
            // authentication
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(cleanPhone, password));

            System.out.println("Spring Security authentication successful for phone: " + cleanPhone);

            // Generate JWT token
            String token = jwtConfig.generateToken(user);

            String fullName = (user.getFirstname() != null ? user.getFirstname() : "") +
                    (user.getLastname() != null ? " " + user.getLastname() : "");
            if (fullName.trim().isEmpty()) {
                fullName = "User";
            }

            System.out.println("Telegram login successful for phone: " + cleanPhone + ", User ID: " + user.getId());

            return ResponseEntity.ok(TelegramLoginResponse.success(token, fullName.trim(), user));

        } catch (UserDeletedException e) {
            // User exists but isDeleted=1 — redirect to profile to complete/reactivate
            String cleanPhone = request.phone().replaceAll("[^0-9]", "");
            System.out.println("Telegram user is deleted, profile required: phone=" + cleanPhone);
            return ResponseEntity.ok(TelegramLoginResponse.profileRequired(cleanPhone, request.telegramId()));
        } catch (uz.education.exception.UserNotRegisteredException e) {
            // User does not exist - redirect to profile to create new user
            String cleanPhone = request.phone().replaceAll("[^0-9]", "");
            System.out.println("Telegram user not registered, profile confirmation required: phone=" + cleanPhone);
            return ResponseEntity.ok(TelegramLoginResponse.profileRequired(cleanPhone, request.telegramId()));
        } catch (Exception e) {
            System.err.println("Telegram auth failed for phone " + request.phone() + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new TelegramLoginResponse(null, "Telegram authentication failed: " + e.getMessage(), null,
                            null, null, null));
        }
    }

    /**
     * Complete Telegram profile: reactivate deleted user or create new.
     * No auth required — called when user opens web app with phone+telegram_id but
     * was deleted.
     */
    @PostMapping("/telegram-complete-profile")
    public ResponseEntity<LoginResponse> telegramCompleteProfile(
            @Valid @RequestBody TelegramCompleteProfileRequest request) {
        try {
            User user = userService.completeTelegramProfile(request);
            String token = jwtConfig.generateToken(user);
            String fullName = (user.getFirstname() != null ? user.getFirstname() : "") +
                    (user.getLastname() != null ? " " + user.getLastname() : "");
            if (fullName.trim().isEmpty())
                fullName = "User";
            return ResponseEntity.ok(new LoginResponse(token, fullName.trim(), user));
        } catch (Exception e) {
            System.err.println("Telegram complete profile failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new LoginResponse(null, "Profile completion failed: " + e.getMessage(), null));
        }
    }
}