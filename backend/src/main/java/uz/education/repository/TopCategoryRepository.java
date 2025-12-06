package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.TopCategory;

import java.util.List;

@Repository
public interface TopCategoryRepository extends JpaRepository<TopCategory, Long> {

    @Query("SELECT tc FROM TopCategory tc WHERE " +
           "LOWER(tc.nameUz) LIKE LOWER(CONCAT('%', ?1, '%')) OR " +
           "LOWER(tc.nameRu) LIKE LOWER(CONCAT('%', ?1, '%'))")
    List<TopCategory> findByNameContaining(String searchText);

    List<TopCategory> findAll();
}
