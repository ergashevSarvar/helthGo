package uz.education.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.dto.DoctorsWHRequest;
import uz.education.dto.DoctorsWHResponse;
import uz.education.services.DoctorsWHService;

import java.util.List;

@RestController
@RequestMapping("/api/wh")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorsWHController {

    @Autowired
    private DoctorsWHService doctorsWHService;

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<DoctorsWHResponse>> createDoctorWorkingHours(
            @Valid @RequestBody DoctorsWHRequest request,
            HttpServletRequest httpRequest) {
        try {
            // Get language from Accept-Language header, default to 'uz'
            String language = httpRequest.getHeader("Accept-Language");
            if (language == null || language.isEmpty()) {
                language = "uz";
            } else {
                // Extract language code (e.g., "uz" from "uz" or "ru" from "ru")
                language = language.toLowerCase().split(",")[0].trim();
                if (!language.equals("ru") && !language.equals("uz")) {
                    language = "uz"; // Default to uz if not ru or uz
                }
            }
            
            DoctorsWHResponse response = doctorsWHService.createDoctorWorkingHours(request, language);
            String successMsg = "ru".equals(language) 
                ? "Рабочие часы врача успешно созданы"
                : "Shifokor ish vaqtlari muvaffaqiyatli yaratildi";
            return ResponseEntity.ok(ApiResponse.success(response, successMsg));
        } catch (Exception e) {
            // Error message is already in the correct language from service
            return ResponseEntity.ok(ApiResponse.error(1, e.getMessage()));
        }
    }

    @PostMapping("/getAll")
    public ResponseEntity<ApiResponse<List<DoctorsWHResponse>>> getAllDoctorsWorkingHours() {
        try {
            List<DoctorsWHResponse> doctors = doctorsWHService.getAllDoctorsWorkingHours();
            return ResponseEntity.ok(ApiResponse.success(doctors, "All doctors working hours retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to get all doctors working hours: " + e.getMessage()));
        }
    }

    @PostMapping("/getById")
    public ResponseEntity<ApiResponse<DoctorsWHResponse>> getDoctorWorkingHoursById(@RequestBody IdRequest request) {
        try {
            DoctorsWHResponse response = doctorsWHService.getDoctorWorkingHoursById(request.id());
            return ResponseEntity.ok(ApiResponse.success(response, "Doctor working hours retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Doctor working hours not found: " + e.getMessage()));
        }
    }

    @PostMapping("/getByUserId")
    public ResponseEntity<ApiResponse<DoctorsWHResponse>> getDoctorWorkingHoursByUserId(@RequestBody UserIdRequest request) {
        try {
            DoctorsWHResponse response = doctorsWHService.getDoctorWorkingHoursByUserId(request.userId());
            return ResponseEntity.ok(ApiResponse.success(response, "Doctor working hours retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Doctor working hours not found for user: " + e.getMessage()));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<DoctorsWHResponse>> updateDoctorWorkingHours(@Valid @RequestBody UpdateRequest request) {
        try {
            DoctorsWHResponse response = doctorsWHService.updateDoctorWorkingHours(request.id(), request.data());
            return ResponseEntity.ok(ApiResponse.success(response, "Doctor working hours updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to update doctor working hours: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteDoctorWorkingHours(@RequestBody IdRequest request) {
        try {
            doctorsWHService.deleteDoctorWorkingHours(request.id());
            return ResponseEntity.ok(ApiResponse.success("Doctor working hours deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to delete doctor working hours: " + e.getMessage()));
        }
    }

    @PostMapping("/deleteByUserId")
    public ResponseEntity<ApiResponse<String>> deleteDoctorWorkingHoursByUserId(@RequestBody UserIdRequest request) {
        try {
            doctorsWHService.deleteDoctorWorkingHoursByUserId(request.userId());
            return ResponseEntity.ok(ApiResponse.success("Doctor working hours deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to delete doctor working hours: " + e.getMessage()));
        }
    }

    @PostMapping("/getByDay")
    public ResponseEntity<ApiResponse<List<DoctorsWHResponse>>> getDoctorsWorkingOnDay(@RequestBody DayRequest request) {
        try {
            String[] validDays = {"monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"};
            boolean isValidDay = false;
            for (String validDay : validDays) {
                if (validDay.equalsIgnoreCase(request.day())) {
                    isValidDay = true;
                    break;
                }
            }
            
            if (!isValidDay) {
                return ResponseEntity.ok(ApiResponse.error(1, "Invalid day. Valid days: monday, tuesday, wednesday, thursday, friday, saturday, sunday"));
            }

            List<DoctorsWHResponse> doctors = doctorsWHService.getDoctorsWorkingOnDay(request.day());
            return ResponseEntity.ok(ApiResponse.success(doctors, "Doctors working on " + request.day() + " retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to get doctors for day: " + e.getMessage()));
        }
    }

    @PostMapping("/check")
    public ResponseEntity<ApiResponse<Boolean>> hasDoctorWorkingHours(@RequestBody UserIdRequest request) {
        try {
            boolean hasWorkingHours = doctorsWHService.hasDoctorWorkingHours(request.userId());
            return ResponseEntity.ok(ApiResponse.success(hasWorkingHours, "Doctor working hours check completed"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to check doctor working hours: " + e.getMessage()));
        }
    }

    public record IdRequest(String id) {}
    public record UserIdRequest(String userId) {}
    public record DayRequest(String day) {}
    public record UpdateRequest(String id, DoctorsWHRequest data) {}
}
