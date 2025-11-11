package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uz.education.entity.LowCategory;

@Repository
public interface LowCategoryRepository extends JpaRepository<LowCategory, Long> {
}
