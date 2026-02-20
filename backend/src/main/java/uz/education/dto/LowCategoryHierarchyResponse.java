package uz.education.dto;

import java.util.ArrayList;
import java.util.List;

public class LowCategoryHierarchyResponse {
    private Long rootLowCategoryId;
    private List<LowCategoryHierarchyNodeResponse> nodes = new ArrayList<>();

    public Long getRootLowCategoryId() {
        return rootLowCategoryId;
    }

    public void setRootLowCategoryId(Long rootLowCategoryId) {
        this.rootLowCategoryId = rootLowCategoryId;
    }

    public List<LowCategoryHierarchyNodeResponse> getNodes() {
        return nodes;
    }

    public void setNodes(List<LowCategoryHierarchyNodeResponse> nodes) {
        this.nodes = nodes;
    }
}
