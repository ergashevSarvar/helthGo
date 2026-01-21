package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Holiday;

import java.util.List;
import java.util.Optional;

@Repository
public interface HolidayRepository extends JpaRepository<Holiday, String> {
    
    @Query("SELECT h FROM Holiday h WHERE h.isDeleted = 0")
    List<Holiday> findAllActive();

    @Query("SELECT COUNT(h) FROM Holiday h WHERE h.isDeleted = 0")
    long countAllActive();
    
    @Query("SELECT h FROM Holiday h WHERE h.id = ?1 AND h.isDeleted = 0")
    Optional<Holiday> findActiveById(String id);
    
    @Query("SELECT h FROM Holiday h WHERE h.userId = ?1 AND h.isDeleted = 0")
    List<Holiday> findByUserId(String userId);
    
    @Query("SELECT h FROM Holiday h WHERE h.userId IN ?1 AND h.isDeleted = 0")
    List<Holiday> findByUserIdIn(List<String> userIds);
}
