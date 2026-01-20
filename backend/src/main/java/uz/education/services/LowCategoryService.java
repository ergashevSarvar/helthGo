package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.LowCategory;
import uz.education.repository.LowCategoryRepository;

import java.util.List;
import java.util.Optional;

@Service
public class LowCategoryService {

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    public List<LowCategory> getAllLowCategories() {
        return lowCategoryRepository.findAllActive();
    }

    public Optional<LowCategory> getLowCategoryById(Long id) {
        return lowCategoryRepository.findActiveById(id);
    }

    public LowCategory createLowCategory(LowCategory lowCategory) {
        return lowCategoryRepository.save(lowCategory);
    }

    public LowCategory updateLowCategory(Long id, LowCategory lowCategoryDetails) {
        Optional<LowCategory> optionalLowCategory = lowCategoryRepository.findActiveById(id);
        if (optionalLowCategory.isPresent()) {
            LowCategory lowCategory = optionalLowCategory.get();
            lowCategory.setNameUz(lowCategoryDetails.getNameUz());
            lowCategory.setNameRu(lowCategoryDetails.getNameRu());
            lowCategory.setCategoryId(lowCategoryDetails.getCategoryId());
            lowCategory.setTopCategoryId(lowCategoryDetails.getTopCategoryId());
            lowCategory.setPrice1(lowCategoryDetails.getPrice1());
            lowCategory.setPrice2(lowCategoryDetails.getPrice2());
            lowCategory.setTreatTime(lowCategoryDetails.getTreatTime());
            lowCategory.setBreakTime(lowCategoryDetails.getBreakTime());
            if (lowCategoryDetails.getShow() != null) {
                lowCategory.setShow(lowCategoryDetails.getShow());
            }
            return lowCategoryRepository.save(lowCategory);
        }
        return null;
    }

    public boolean deleteLowCategory(Long id) {
        Optional<LowCategory> optionalLowCategory = lowCategoryRepository.findActiveById(id);
        if (optionalLowCategory.isPresent()) {
            LowCategory lowCategory = optionalLowCategory.get();
            lowCategory.setDeleted(1); // Soft delete
            lowCategoryRepository.save(lowCategory);
            return true;
        }
        return false;
    }
}
