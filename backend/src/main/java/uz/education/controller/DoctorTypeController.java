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
            return ResponseEntity.ok(ApiResponse.success(doctorTypes, "Mutaxassisliklar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(11, "Mutaxassisliklarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<DoctorType>> createDoctorType(@RequestBody DoctorType doctorType) {
        try {
            if (doctorType.getNameUz() == null || doctorType.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(12, "Mutaxassislik nomi kiritilishi shart"));
            }
            DoctorType createdDoctorType = doctorTypeService.createDoctorType(doctorType);
            return ResponseEntity.ok(ApiResponse.success(createdDoctorType, "Mutaxassislik muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(13, "Mutaxassislik yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<DoctorType>> updateDoctorType(@RequestBody DoctorType doctorType) {
        try {
            if (doctorType.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(14, "Mutaxassislik ID kiritilishi shart"));
            }
            if (doctorType.getNameUz() == null || doctorType.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(15, "Mutaxassislik nomi kiritilishi shart"));
            }
            DoctorType updatedDoctorType = doctorTypeService.updateDoctorType(doctorType.getId(), doctorType);
            if (updatedDoctorType != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedDoctorType, "Mutaxassislik muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(16, "Mutaxassislik topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(17, "Mutaxassislik yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteDoctorType(@RequestBody DoctorType doctorType) {
        try {
            if (doctorType.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(18, "Mutaxassislik ID kiritilishi shart"));
            }
            boolean deleted = doctorTypeService.deleteDoctorType(doctorType.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Mutaxassislik muvaffaqiyatli o'chirildi", "Mutaxassislik muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(19, "Mutaxassislik topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(20, "Mutaxassislik o'chirishda xatolik yuz berdi"));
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

}
