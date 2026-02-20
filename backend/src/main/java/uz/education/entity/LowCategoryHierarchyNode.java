package uz.education.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "LOW_CATEGORY_HIERARCHY_NODE", indexes = {
        @Index(columnList = "id", unique = true),
        @Index(columnList = "ROOT_LOW_CATEGORY_ID"),
        @Index(columnList = "PARENT_NODE_ID"),
        @Index(columnList = "LOW_CATEGORY_ID"),
        @Index(columnList = "IS_ACTIVE")
})
@NoArgsConstructor
@AllArgsConstructor
public class LowCategoryHierarchyNode extends AbstractAuditingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "ROOT_LOW_CATEGORY_ID", nullable = false)
    private Long rootLowCategoryId;

    @Column(name = "PARENT_NODE_ID")
    private Long parentNodeId;

    @Column(name = "LOW_CATEGORY_ID", nullable = false)
    private Long lowCategoryId;

    @Column(name = "ORDER_POSITION", nullable = false)
    private Integer orderPosition = 0;

    @Column(name = "DAYS_AFTER", nullable = false)
    private Integer daysAfter = 1;

    @Column(name = "IS_ACTIVE", nullable = false)
    private Integer isActive = 1;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRootLowCategoryId() {
        return rootLowCategoryId;
    }

    public void setRootLowCategoryId(Long rootLowCategoryId) {
        this.rootLowCategoryId = rootLowCategoryId;
    }

    public Long getParentNodeId() {
        return parentNodeId;
    }

    public void setParentNodeId(Long parentNodeId) {
        this.parentNodeId = parentNodeId;
    }

    public Long getLowCategoryId() {
        return lowCategoryId;
    }

    public void setLowCategoryId(Long lowCategoryId) {
        this.lowCategoryId = lowCategoryId;
    }

    public Integer getOrderPosition() {
        return orderPosition;
    }

    public void setOrderPosition(Integer orderPosition) {
        this.orderPosition = orderPosition;
    }

    public Integer getDaysAfter() {
        return daysAfter;
    }

    public void setDaysAfter(Integer daysAfter) {
        this.daysAfter = daysAfter;
    }

    public Integer getIsActive() {
        return isActive;
    }

    public void setIsActive(Integer isActive) {
        this.isActive = isActive;
    }
}
