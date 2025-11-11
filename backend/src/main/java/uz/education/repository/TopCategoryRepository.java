package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uz.education.entity.TopCategory;

@Repository
public interface TopCategoryRepository extends JpaRepository<TopCategory, Long> {
}
