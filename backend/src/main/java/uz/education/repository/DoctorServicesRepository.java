package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.DoctorServices;

import java.util.List;

@Repository
public interface DoctorServicesRepository extends JpaRepository<DoctorServices, String> {
    
    @Query("SELECT ds FROM DoctorServices ds WHERE ds.userId = :userId AND (ds.isDeleted IS NULL OR ds.isDeleted = 0)")
    List<DoctorServices> findByUserId(@Param("userId") String userId);
    
    @Query("SELECT ds FROM DoctorServices ds WHERE ds.userId = :userId AND ds.lowCategoryId = :lowCategoryId AND (ds.isDeleted IS NULL OR ds.isDeleted = 0)")
    List<DoctorServices> findByUserIdAndLowCategoryId(@Param("userId") String userId, @Param("lowCategoryId") String lowCategoryId);
    
    /**
     * Find distinct user IDs (doctors) by categories
     * All provided category parameters must match (AND condition)
     */
    @Query("SELECT DISTINCT ds.userId FROM DoctorServices ds WHERE " +
           "(ds.isDeleted IS NULL OR ds.isDeleted = 0) AND " +
           "(:topCategoryId IS NULL OR ds.topCategoryId = :topCategoryId) AND " +
           "(:categoryId IS NULL OR ds.categoryId = :categoryId) AND " +
           "(:lowCategoryId IS NULL OR ds.lowCategoryId = :lowCategoryId)")
    List<String> findDistinctUserIdsByCategories(
        @Param("topCategoryId") String topCategoryId,
        @Param("categoryId") String categoryId,
        @Param("lowCategoryId") String lowCategoryId
    );
}
