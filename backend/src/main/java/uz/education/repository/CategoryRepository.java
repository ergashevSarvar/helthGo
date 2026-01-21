package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Category;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    @Query("SELECT c FROM Category c WHERE c.isDeleted = 0")
    List<Category> findAllActive();

    @Query("SELECT COUNT(c) FROM Category c WHERE c.isDeleted = 0")
    long countAllActive();
    
    @Query("SELECT c FROM Category c WHERE c.id = ?1 AND c.isDeleted = 0")
    Optional<Category> findActiveById(Long id);

    @Query("SELECT c FROM Category c WHERE c.isDeleted = 0 AND " +
           "(LOWER(c.nameUz) LIKE LOWER(CONCAT('%', ?1, '%')) OR " +
           "LOWER(c.nameRu) LIKE LOWER(CONCAT('%', ?1, '%')))")
    List<Category> findByNameContaining(String searchText);
}
