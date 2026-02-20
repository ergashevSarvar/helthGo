package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.LowCategoryHierarchyNode;

import java.util.List;

@Repository
public interface LowCategoryHierarchyNodeRepository extends JpaRepository<LowCategoryHierarchyNode, Long> {

    @Query("SELECT n FROM LowCategoryHierarchyNode n " +
            "WHERE n.rootLowCategoryId = ?1 AND n.isDeleted = 0 AND n.isActive = 1 " +
            "ORDER BY COALESCE(n.parentNodeId, 0), n.orderPosition, n.id")
    List<LowCategoryHierarchyNode> findActiveTreeByRootLowCategoryId(Long rootLowCategoryId);

    @Query("SELECT n FROM LowCategoryHierarchyNode n " +
            "WHERE n.rootLowCategoryId = ?1 AND n.isDeleted = 0")
    List<LowCategoryHierarchyNode> findAllNotDeletedByRootLowCategoryId(Long rootLowCategoryId);
}
