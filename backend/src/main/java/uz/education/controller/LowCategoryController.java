package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.LowCategory;
import uz.education.services.LowCategoryService;

import java.util.List;

@RestController
@RequestMapping("/api/lowcat")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class LowCategoryController {

    @Autowired
    private LowCategoryService lowCategoryService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<LowCategory>>> getAllLowCategories() {
        try {
            List<LowCategory> lowCategories = lowCategoryService.getAllLowCategories();
            return ResponseEntity.ok(ApiResponse.success(lowCategories, "Quyi kategoriyalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(21, "Quyi kategoriyalarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<LowCategory>> createLowCategory(@RequestBody LowCategory lowCategory) {
        try {
            if (lowCategory.getNameUz() == null || lowCategory.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(22, "Quyi kategoriya nomi kiritilishi shart"));
            }
            if (lowCategory.getCategoryId() == null || lowCategory.getCategoryId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(23, "Kategoriya ID kiritilishi shart"));
            }
            LowCategory createdLowCategory = lowCategoryService.createLowCategory(lowCategory);
            return ResponseEntity.ok(ApiResponse.success(createdLowCategory, "Quyi kategoriya muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(24, "Quyi kategoriya yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<LowCategory>> updateLowCategory(@RequestBody LowCategory lowCategory) {
        try {
            if (lowCategory.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(25, "Quyi kategoriya ID kiritilishi shart"));
            }
            if (lowCategory.getNameUz() == null || lowCategory.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(26, "Quyi kategoriya nomi kiritilishi shart"));
            }
            if (lowCategory.getCategoryId() == null || lowCategory.getCategoryId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(27, "Kategoriya ID kiritilishi shart"));
            }
            LowCategory updatedLowCategory = lowCategoryService.updateLowCategory(lowCategory.getId(), lowCategory);
            if (updatedLowCategory != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedLowCategory, "Quyi kategoriya muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(28, "Quyi kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(29, "Quyi kategoriya yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteLowCategory(@RequestBody LowCategory lowCategory) {
        try {
            if (lowCategory.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(30, "Quyi kategoriya ID kiritilishi shart"));
            }
            boolean deleted = lowCategoryService.deleteLowCategory(lowCategory.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Quyi kategoriya muvaffaqiyatli o'chirildi", "Quyi kategoriya muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(31, "Quyi kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(32, "Quyi kategoriya o'chirishda xatolik yuz berdi"));
        }
    }
}
