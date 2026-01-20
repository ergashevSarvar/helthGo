package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.TopCategory;
import uz.education.repository.TopCategoryRepository;

import java.util.List;
import java.util.Optional;

@Service
public class TopCategoryService {

    @Autowired
    private TopCategoryRepository topCategoryRepository;

    public List<TopCategory> getAllTopCategories() {
        return topCategoryRepository.findAll();
    }

    public Optional<TopCategory> getTopCategoryById(Long id) {
        return topCategoryRepository.findById(id);
    }

    public TopCategory createTopCategory(TopCategory topCategory) {
        return topCategoryRepository.save(topCategory);
    }

    public TopCategory updateTopCategory(Long id, TopCategory topCategoryDetails) {
        Optional<TopCategory> optionalTopCategory = topCategoryRepository.findById(id);
        if (optionalTopCategory.isPresent()) {
            TopCategory topCategory = optionalTopCategory.get();
            topCategory.setNameUz(topCategoryDetails.getNameUz());
            topCategory.setNameRu(topCategoryDetails.getNameRu());
            if (topCategoryDetails.getShow() != null) {
                topCategory.setShow(topCategoryDetails.getShow());
            }
            return topCategoryRepository.save(topCategory);
        }
        return null;
    }

    public boolean deleteTopCategory(Long id) {
        Optional<TopCategory> optionalTopCategory = topCategoryRepository.findById(id);
        if (optionalTopCategory.isPresent()) {
            topCategoryRepository.deleteById(id); // Hard delete since TopCategory doesn't extend AbstractAuditingEntity
            return true;
        }
        return false;
    }
}
