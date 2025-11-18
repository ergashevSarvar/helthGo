package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.User;
import uz.education.services.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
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

    @PostMapping("/bySpeciality")
    public ResponseEntity<ApiResponse<List<User>>> getDoctorsBySpeciality(@RequestBody SpecialityRequest request) {
        try {
            List<User> doctors = userService.getDoctorsBySpeciality(request.specialityId());
            // Convert photos to base64 for all doctors
            List<User> responseDoctors = doctors.stream()
                .map(doctor -> userService.createResponseUserForList(doctor))
                .toList();
            
            return ResponseEntity.ok(ApiResponse.success(responseDoctors, "Mutaxassislik bo'yicha shifokorlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get doctors by speciality error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(1, "Mutaxassislik bo'yicha shifokorlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<Boolean>> deleteDoctor(@RequestBody DeleteRequest request, Authentication authentication) {
        try {
            String currentUserId = null;
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                User currentUser = (User) authentication.getPrincipal();
                currentUserId = currentUser.getId();
            }
            
            boolean deleted = userService.deleteDoctor(request.id(), currentUserId);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success(true, "Shifokor muvaffaqiyatli o'chirildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(1, "Shifokor topilmadi yoki allaqachon o'chirilgan"));
            }
        } catch (Exception e) {
            System.err.println("Delete doctor error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok(ApiResponse.error(1, "Shifokorni o'chirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/search")
    public ResponseEntity<ApiResponse<List<User>>> searchDoctors(@RequestBody SearchRequest request) {
        try {
            List<User> doctors = userService.searchDoctorsByName(request.searchingText());
            
            // Convert photos to base64 for all doctors
            List<User> responseDoctors = doctors.stream()
                .map(doctor -> userService.createResponseUserForList(doctor))
                .toList();
            
            String message = responseDoctors.isEmpty() 
                ? "Qidiruv bo'yicha shifokorlar topilmadi" 
                : responseDoctors.size() + " ta shifokor topildi";
                
            return ResponseEntity.ok(ApiResponse.success(responseDoctors, message));
        } catch (Exception e) {
            System.err.println("Search doctors error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok(ApiResponse.error(1, "Shifokorlarni qidirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    public record SpecialityRequest(String specialityId) {}
    public record DeleteRequest(String id) {}
    public record SearchRequest(String searchingText) {}
}
