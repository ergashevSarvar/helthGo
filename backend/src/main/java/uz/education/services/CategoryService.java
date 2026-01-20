package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Category;
import uz.education.repository.CategoryRepository;

import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAllActive();
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findActiveById(id);
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category categoryDetails) {
        Optional<Category> optionalCategory = categoryRepository.findActiveById(id);
        if (optionalCategory.isPresent()) {
            Category category = optionalCategory.get();
            category.setNameUz(categoryDetails.getNameUz());
            category.setNameRu(categoryDetails.getNameRu());
            if (categoryDetails.getShow() != null) {
                category.setShow(categoryDetails.getShow());
            }
            return categoryRepository.save(category);
        }
        return null;
    }

    public boolean deleteCategory(Long id) {
        Optional<Category> optionalCategory = categoryRepository.findActiveById(id);
        if (optionalCategory.isPresent()) {
            Category category = optionalCategory.get();
            category.setDeleted(1); // Soft delete
            categoryRepository.save(category);
            return true;
        }
        return false;
    }
}
