package uz.education.dto;

public class LowCategoryHierarchyNodeRequest {
    private String clientNodeId;
    private String parentClientNodeId;
    private Long lowCategoryId;
    private Integer orderPosition;
    private Integer daysAfter;
    private Integer isActive;

    public String getClientNodeId() {
        return clientNodeId;
    }

    public void setClientNodeId(String clientNodeId) {
        this.clientNodeId = clientNodeId;
    }

    public String getParentClientNodeId() {
        return parentClientNodeId;
    }

    public void setParentClientNodeId(String parentClientNodeId) {
        this.parentClientNodeId = parentClientNodeId;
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
