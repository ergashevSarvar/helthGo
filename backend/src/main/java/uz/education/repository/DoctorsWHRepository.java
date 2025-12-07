package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.DoctorsWH;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorsWHRepository extends JpaRepository<DoctorsWH, String> {
    
    /**
     * Find doctor's working hours by user ID (excluding deleted)
     */
    @Query("SELECT d FROM DoctorsWH d WHERE d.userId = :userId AND (d.isDeleted IS NULL OR d.isDeleted = 0)")
    Optional<DoctorsWH> findByUserId(@Param("userId") String userId);
    
    /**
     * Find all working hours by multiple user IDs (excluding deleted)
     */
    @Query("SELECT d FROM DoctorsWH d WHERE d.userId IN :userIds AND (d.isDeleted IS NULL OR d.isDeleted = 0)")
    List<DoctorsWH> findByUserIdIn(@Param("userIds") List<String> userIds);
    
    /**
     * Find all working doctors for a specific day (excluding deleted)
     * @param dayColumn the day column name (monday, tuesday, etc.)
     * @return list of doctors working on that day
     */
    @Query("SELECT d FROM DoctorsWH d WHERE (d.isDeleted IS NULL OR d.isDeleted = 0) AND (" +
           "(:day = 'monday' AND d.monday > 0) OR " +
           "(:day = 'tuesday' AND d.tuesday > 0) OR " +
           "(:day = 'wednesday' AND d.wednesday > 0) OR " +
           "(:day = 'thursday' AND d.thursday > 0) OR " +
           "(:day = 'friday' AND d.friday > 0) OR " +
           "(:day = 'saturday' AND d.saturday > 0) OR " +
           "(:day = 'sunday' AND d.sunday > 0))")
    List<DoctorsWH> findDoctorsWorkingOnDay(@Param("day") String day);
    
    /**
     * Find all doctors with their working hours (excluding deleted)
     */
    @Query("SELECT d FROM DoctorsWH d JOIN FETCH d.user WHERE (d.isDeleted IS NULL OR d.isDeleted = 0)")
    List<DoctorsWH> findAllWithUsers();
    
    /**
     * Check if doctor exists by user ID (excluding deleted)
     */
    @Query("SELECT COUNT(d) > 0 FROM DoctorsWH d WHERE d.userId = :userId AND (d.isDeleted IS NULL OR d.isDeleted = 0)")
    boolean existsByUserId(@Param("userId") String userId);
    
    /**
     * Delete by user ID
     */
    void deleteByUserId(String userId);
}