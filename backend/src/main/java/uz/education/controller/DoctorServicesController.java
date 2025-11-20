package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.DoctorServices;
import uz.education.services.DoctorServicesService;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/doctorservices")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorServicesController {

    private final DoctorServicesService doctorServicesService;

    @PostMapping("/byUserId")
    public ResponseEntity<ApiResponse<List<DoctorServices>>> getServicesByUserId(@RequestBody DoctorServicesRequest request) {
        try {
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "User ID kiritilishi shart"));
            }
            
            List<DoctorServices> services = doctorServicesService.getServicesByUserId(request.getUserId());
            return ResponseEntity.ok(ApiResponse.success(services, "Shifokor xizmatlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get doctor services error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(2, "Shifokor xizmatlarini olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/save")
    public ResponseEntity<ApiResponse<String>> saveDoctorServices(@RequestBody DoctorServicesSaveRequest request) {
        try {
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "User ID kiritilishi shart"));
            }
            
            doctorServicesService.saveDoctorServices(request.getUserId(), request.getServices());
            return ResponseEntity.ok(ApiResponse.success("OK", "Shifokor xizmatlari muvaffaqiyatli saqlandi"));
        } catch (Exception e) {
            System.err.println("Save doctor services error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(3, "Shifokor xizmatlarini saqlashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteDoctorServices(@RequestBody DoctorServicesRequest request) {
        try {
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "User ID kiritilishi shart"));
            }
            
            doctorServicesService.deleteServicesByUserId(request.getUserId());
            return ResponseEntity.ok(ApiResponse.success("OK", "Shifokor xizmatlari muvaffaqiyatli o'chirildi"));
        } catch (Exception e) {
            System.err.println("Delete doctor services error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(4, "Shifokor xizmatlarini o'chirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/groupedCategories")
    public ResponseEntity<ApiResponse<Map<String, Set<String>>>> getGroupedCategories(@RequestBody DoctorServicesRequest request) {
        try {
            if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "User ID kiritilishi shart"));
            }
            
            Map<String, Set<String>> groupedCategories = doctorServicesService.getGroupedCategoriesByUserId(request.getUserId());
            return ResponseEntity.ok(ApiResponse.success(groupedCategories, "Kategoriyalar muvaffaqiyatli guruhlandi"));
        } catch (Exception e) {
            System.err.println("Get grouped categories error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(5, "Kategoriyalarni guruhlashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    // Inner classes for request DTOs
    public static class DoctorServicesRequest {
        private String userId;

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }
    }

    public static class DoctorServicesSaveRequest {
        private String userId;
        private List<DoctorServices> services;

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }

        public List<DoctorServices> getServices() {
            return services;
        }

        public void setServices(List<DoctorServices> services) {
            this.services = services;
        }
    }
}

