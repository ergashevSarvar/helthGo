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
import uz.education.dto.TelegramLoginRequest;
import uz.education.entity.User;
import uz.education.services.UserService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtConfig jwtConfig;
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        System.out.println("Login attempt for user: " + request.login()); // Debug log
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.login(), request.password())
            );

            User user = (User) userService.loadUserByUsername(request.login());
            String token = jwtConfig.generateToken(user);

            String fullName = user.getFirstname() + " " + user.getLastname();
            System.out.println("Login successful for user: " + request.login()); // Debug log
            return ResponseEntity.ok(new LoginResponse(token, fullName, user));

        } catch (Exception e) {
            System.err.println("Auth failed for user " + request.login() + ": " + e.getMessage());  // Enhanced error log
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new LoginResponse(null, "Invalid credentials", null));
        }
    }

    @PostMapping("/telegram-login")
    public ResponseEntity<LoginResponse> telegramLogin(@Valid @RequestBody TelegramLoginRequest request) {
        System.out.println("Telegram login attempt for phone: " + request.phone());
        
        try {
            // Authenticate or register user via Telegram
            User user = userService.authenticateOrRegisterTelegramUser(
                request.phone(), 
                request.telegramId(), 
                request.firstName(), 
                request.lastName()
            );
            
            // Generate JWT token
            String token = jwtConfig.generateToken(user);
            
            String fullName = user.getFirstname() + " " + user.getLastname();
            System.out.println("Telegram login successful for phone: " + request.phone());
            
            return ResponseEntity.ok(new LoginResponse(token, fullName, user));
            
        } catch (Exception e) {
            System.err.println("Telegram auth failed for phone " + request.phone() + ": " + e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LoginResponse(null, "Telegram authentication failed", null));
        }
    }
}