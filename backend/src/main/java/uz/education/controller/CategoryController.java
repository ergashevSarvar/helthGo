package uz.education.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import uz.education.dto.ApiResponse;
import uz.education.entity.Category;
import uz.education.services.CategoryService;

@RestController
@RequestMapping("/api/cat")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<Category>>> getAllCategories() {
        try {
            List<Category> categories = categoryService.getAllCategories();
            return ResponseEntity.ok(ApiResponse.success(categories, "Kategoriyalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Kategoriyalarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Category>> createCategory(@RequestBody Category category) {
        try {
            if (category.getNameUz() == null || category.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(2, "Kategoriya nomi kiritilishi shart"));
            }
            Category createdCategory = categoryService.createCategory(category);
            return ResponseEntity.ok(ApiResponse.success(createdCategory, "Kategoriya muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(3, "Kategoriya yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<Category>> updateCategory(@RequestBody Category category) {
        try {
            if (category.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(4, "Kategoriya ID kiritilishi shart"));
            }
            if (category.getNameUz() == null || category.getNameUz().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(5, "Kategoriya nomi kiritilishi shart"));
            }
            Category updatedCategory = categoryService.updateCategory(category.getId(), category);
            if (updatedCategory != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedCategory, "Kategoriya muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(6, "Kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(7, "Kategoriya yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteCategory(@RequestBody Category category) {
        try {
            if (category.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(8, "Kategoriya ID kiritilishi shart"));
            }
            boolean deleted = categoryService.deleteCategory(category.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Kategoriya muvaffaqiyatli o'chirildi", "Kategoriya muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(9, "Kategoriya topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(10, "Kategoriya o'chirishda xatolik yuz berdi"));
        }
    }
}
