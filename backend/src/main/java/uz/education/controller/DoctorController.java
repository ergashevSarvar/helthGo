package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.User;
import uz.education.services.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorController {

    private final UserService userService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<User>>> getAllDoctors() {
        try {
            List<User> doctors = userService.getAllDoctors();
            // Convert photos to base64 for all doctors
            List<User> responseDoctors = doctors.stream()
                .map(doctor -> userService.createResponseUserForList(doctor))
                .toList();
            
            return ResponseEntity.ok(ApiResponse.success(responseDoctors, "Barcha shifokorlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get all doctors error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(1, "Shifokorlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }
}
