package uz.education.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import uz.education.entity.Courses;

import java.util.List;

public interface CoursesRepository extends JpaRepository<Courses, String> {
    void deleteById(String id);
    
    // Find all non-deleted courses (for pagination)
    @Query("SELECT c FROM Courses c WHERE c.isDeleted = 0 OR c.isDeleted IS NULL")
    Page<Courses> findAllActive(Pageable pageable);
    
    // Find all non-deleted courses (for regular list)
    @Query("SELECT c FROM Courses c WHERE c.isDeleted = 0 OR c.isDeleted IS NULL")
    List<Courses> findAllActive();
}
