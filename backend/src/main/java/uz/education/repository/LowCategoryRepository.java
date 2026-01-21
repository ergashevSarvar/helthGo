package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.LowCategory;

import java.util.List;
import java.util.Optional;

@Repository
public interface LowCategoryRepository extends JpaRepository<LowCategory, Long> {
    
    @Query("SELECT lc FROM LowCategory lc WHERE lc.isDeleted = 0")
    List<LowCategory> findAllActive();

    @Query("SELECT COUNT(lc) FROM LowCategory lc WHERE lc.isDeleted = 0")
    long countAllActive();
    
    @Query("SELECT lc FROM LowCategory lc WHERE lc.id = ?1 AND lc.isDeleted = 0")
    Optional<LowCategory> findActiveById(Long id);

    @Query("SELECT lc FROM LowCategory lc WHERE lc.isDeleted = 0 AND " +
           "(LOWER(lc.nameUz) LIKE LOWER(CONCAT('%', ?1, '%')) OR " +
           "LOWER(lc.nameRu) LIKE LOWER(CONCAT('%', ?1, '%')))")
    List<LowCategory> findByNameContaining(String searchText);
}
