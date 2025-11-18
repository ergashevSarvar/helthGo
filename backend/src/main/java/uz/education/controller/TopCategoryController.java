package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.TopCategory;
import uz.education.services.TopCategoryService;

import java.util.List;

@RestController
@RequestMapping("/api/topcat")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class TopCategoryController {

    @Autowired
    private TopCategoryService topCategoryService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<TopCategory>>> getAllTopCategories() {
        try {
            List<TopCategory> topCategories = topCategoryService.getAllTopCategories();
            return ResponseEntity.ok(ApiResponse.success(topCategories, "Yuqori kategoriyalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(11, "Yuqori kategoriyalarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<TopCategory>> createTopCategory(@RequestBody TopCategory topCategory) {
        try {
            if (topCategory.getNameUz() == null || topCategory.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(12, "Yuqori kategoriya nomi kiritilishi shart"));
            }
            TopCategory createdTopCategory = topCategoryService.createTopCategory(topCategory);
            return ResponseEntity.ok(ApiResponse.success(createdTopCategory, "Yuqori kategoriya muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(13, "Yuqori kategoriya yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<TopCategory>> updateTopCategory(@RequestBody TopCategory topCategory) {
        try {
            if (topCategory.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(14, "Yuqori kategoriya ID kiritilishi shart"));
            }
            if (topCategory.getNameUz() == null || topCategory.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(15, "Yuqori kategoriya nomi kiritilishi shart"));
            }
            TopCategory updatedTopCategory = topCategoryService.updateTopCategory(topCategory.getId(), topCategory);
            if (updatedTopCategory != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedTopCategory, "Yuqori kategoriya muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(16, "Yuqori kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(17, "Yuqori kategoriya yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteTopCategory(@RequestBody TopCategory topCategory) {
        try {
            if (topCategory.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(18, "Yuqori kategoriya ID kiritilishi shart"));
            }
            boolean deleted = topCategoryService.deleteTopCategory(topCategory.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Yuqori kategoriya muvaffaqiyatli o'chirildi", "Yuqori kategoriya muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(19, "Yuqori kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(20, "Yuqori kategoriya o'chirishda xatolik yuz berdi"));
        }
    }
}
