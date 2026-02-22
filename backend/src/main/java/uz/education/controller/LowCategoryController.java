package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import uz.education.dto.ApiResponse;
import uz.education.dto.LowCategoryHierarchyGetRequest;
import uz.education.dto.LowCategoryHierarchyResponse;
import uz.education.dto.LowCategoryHierarchySaveRequest;
import uz.education.dto.LowCategoryPageRequest;
import uz.education.entity.LowCategory;
import uz.education.services.LowCategoryHierarchyService;
import uz.education.services.LowCategoryService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lowcat")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz" })
public class LowCategoryController {

    @Autowired
    private LowCategoryService lowCategoryService;

    @Autowired
    private LowCategoryHierarchyService lowCategoryHierarchyService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<LowCategory>>> getAllLowCategories() {
        try {
            List<LowCategory> lowCategories = lowCategoryService.getAllLowCategories();
            return ResponseEntity.ok(ApiResponse.success(lowCategories, "Quyi kategoriyalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(21, "Quyi kategoriyalarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/page")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLowCategoriesPage(
            @RequestBody LowCategoryPageRequest request) {
        try {
            Page<LowCategory> pageData = lowCategoryService.getLowCategoriesPage(request);
            Map<String, Object> response = new HashMap<>();
            response.put("data", pageData.getContent());
            response.put("totalRows", pageData.getTotalElements());
            response.put("totalPages", pageData.getTotalPages());
            response.put("currentPage", pageData.getNumber());

            return ResponseEntity.ok(ApiResponse.success(response, "Quyi kategoriyalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(21, "Quyi kategoriyalarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<LowCategory>> createLowCategory(@RequestBody LowCategory lowCategory) {
        try {
            if (lowCategory.getNameUz() == null || lowCategory.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(22, "Quyi kategoriya nomi kiritilishi shart"));
            }
            // categoryId va topCategoryId endi ixtiyoriy - faqat quyi kategoriya
            // kiritilishi shart
            LowCategory createdLowCategory = lowCategoryService.createLowCategory(lowCategory);
            return ResponseEntity
                    .ok(ApiResponse.success(createdLowCategory, "Quyi kategoriya muvaffaqiyatli yaratildi"));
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
            // categoryId va topCategoryId endi ixtiyoriy - faqat quyi kategoriya nomi
            // kiritilishi shart
            LowCategory updatedLowCategory = lowCategoryService.updateLowCategory(lowCategory.getId(), lowCategory);
            if (updatedLowCategory != null) {
                return ResponseEntity
                        .ok(ApiResponse.success(updatedLowCategory, "Quyi kategoriya muvaffaqiyatli yangilandi"));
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
                return ResponseEntity.ok(ApiResponse.success("Quyi kategoriya muvaffaqiyatli o'chirildi",
                        "Quyi kategoriya muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(31, "Quyi kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(32, "Quyi kategoriya o'chirishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/hierarchy/get")
    public ResponseEntity<ApiResponse<LowCategoryHierarchyResponse>> getHierarchy(
            @RequestBody LowCategoryHierarchyGetRequest request) {
        try {
            if (request == null || request.getRootLowCategoryId() == null) {
                return ResponseEntity.ok(ApiResponse.error(33, "Asosiy xizmat ID kiritilishi shart"));
            }
            LowCategoryHierarchyResponse data = lowCategoryHierarchyService
                    .getHierarchy(request.getRootLowCategoryId());
            return ResponseEntity.ok(ApiResponse.success(data, "Xizmat ierarxiyasi olindi"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(34, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(35, "Xizmat ierarxiyasini olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/hierarchy/save")
    public ResponseEntity<ApiResponse<LowCategoryHierarchyResponse>> saveHierarchy(
            @RequestBody LowCategoryHierarchySaveRequest request) {
        try {
            LowCategoryHierarchyResponse data = lowCategoryHierarchyService.saveHierarchy(request);
            return ResponseEntity.ok(ApiResponse.success(data, "Xizmat ierarxiyasi saqlandi"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(36, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(37, "Xizmat ierarxiyasini saqlashda xatolik yuz berdi"));
        }
    }
}
