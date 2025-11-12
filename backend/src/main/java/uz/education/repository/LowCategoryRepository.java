package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.LowCategory;

import java.util.List;
import java.util.Optional;

@Repository
public interface LowCategoryRepository extends JpaRepository<LowCategory, Long> {
    
    @Query("SELECT lc FROM LowCategory lc WHERE lc.isDeleted != 1")
    List<LowCategory> findAllActive();
    
    @Query("SELECT lc FROM LowCategory lc WHERE lc.id = ?1 AND lc.isDeleted != 1")
    Optional<LowCategory> findActiveById(Long id);
}
