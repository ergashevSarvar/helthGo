package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.DoctorType;
import uz.education.services.DoctorTypeService;

import java.util.List;

@RestController
@RequestMapping("/api/doctortype")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorTypeController {

    @Autowired
    private DoctorTypeService doctorTypeService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<DoctorType>>> getAllDoctorTypes() {
        try {
            List<DoctorType> doctorTypes = doctorTypeService.getAllDoctorTypes();
            return ResponseEntity.ok(ApiResponse.success(doctorTypes, "Shifokor turlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(11, "Shifokor turlarini olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<DoctorType>> createDoctorType(@RequestBody DoctorType doctorType) {
        try {
            if (doctorType.getNameUz() == null || doctorType.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(12, "Shifokor turi nomi kiritilishi shart"));
            }
            DoctorType createdDoctorType = doctorTypeService.createDoctorType(doctorType);
            return ResponseEntity.ok(ApiResponse.success(createdDoctorType, "Shifokor turi muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(13, "Shifokor turi yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<DoctorType>> updateDoctorType(@RequestBody UpdateRequest request) {
        try {
            if (request.data().getNameUz() == null || request.data().getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(14, "Shifokor turi nomi kiritilishi shart"));
            }
            DoctorType updatedDoctorType = doctorTypeService.updateDoctorType(request.id(), request.data());
            if (updatedDoctorType != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedDoctorType, "Shifokor turi muvaffaqiyatli yangilandi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(15, "Shifokor turi topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(16, "Shifokor turini yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteDoctorType(@RequestBody IdRequest request) {
        try {
            boolean deleted = doctorTypeService.deleteDoctorType(request.id());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Deleted", "Shifokor turi muvaffaqiyatli o'chirildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(17, "Shifokor turi topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(18, "Shifokor turini o'chirishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/statistics")
    public ResponseEntity<ApiResponse<List<uz.education.dto.DoctorStatisticsDto>>> getDoctorStatistics() {
        try {
            List<uz.education.dto.DoctorStatisticsDto> statistics = doctorTypeService.getDoctorStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics, "Doctor statistics retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to retrieve doctor statistics: " + e.getMessage()));
        }
    }

    public record IdRequest(Long id) {}
    public record UpdateRequest(Long id, DoctorType data) {}
}
