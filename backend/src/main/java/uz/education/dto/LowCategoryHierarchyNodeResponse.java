package uz.education.dto;

public class LowCategoryHierarchyNodeResponse {
    private Long id;
    private Long rootLowCategoryId;
    private Long parentNodeId;
    private Long lowCategoryId;
    private Integer orderPosition;
    private Integer daysAfter;
    private Integer isActive;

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
