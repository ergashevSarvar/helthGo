package uz.education.dto;

import java.util.ArrayList;
import java.util.List;

public class LowCategoryHierarchySaveRequest {
    private Long rootLowCategoryId;
    private List<LowCategoryHierarchyNodeRequest> nodes = new ArrayList<>();

    public Long getRootLowCategoryId() {
        return rootLowCategoryId;
    }

    public void setRootLowCategoryId(Long rootLowCategoryId) {
        this.rootLowCategoryId = rootLowCategoryId;
    }

    public List<LowCategoryHierarchyNodeRequest> getNodes() {
        return nodes;
    }

    public void setNodes(List<LowCategoryHierarchyNodeRequest> nodes) {
        this.nodes = nodes;
    }
}
