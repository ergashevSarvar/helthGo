package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Category;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    @Query("SELECT c FROM Category c WHERE c.isDeleted != 1")
    List<Category> findAllActive();
    
    @Query("SELECT c FROM Category c WHERE c.id = ?1 AND c.isDeleted != 1")
    Optional<Category> findActiveById(Long id);
}
