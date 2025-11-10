package uz.education.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.UserUpdateRequest;
import uz.education.entity.User;
import uz.education.services.UserService;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class UserController {

    private final UserService userService;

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
    public ResponseEntity<User> updateProfile(@Valid @RequestBody UserUpdateRequest request, 
                                            Authentication authentication) {
        try {
            User currentUser = (User) authentication.getPrincipal();
            User updatedUser = userService.updateUserProfile(currentUser.getId(), request);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            System.err.println("Profile update error: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
}