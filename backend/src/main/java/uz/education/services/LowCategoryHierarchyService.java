package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.*;
import uz.education.entity.LowCategoryHierarchyNode;
import uz.education.repository.LowCategoryHierarchyNodeRepository;
import uz.education.repository.LowCategoryRepository;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LowCategoryHierarchyService {

    @Autowired
    private LowCategoryHierarchyNodeRepository hierarchyNodeRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    @Transactional(readOnly = true)
    public LowCategoryHierarchyResponse getHierarchy(Long rootLowCategoryId) {
        validateRootLowCategory(rootLowCategoryId);

        List<LowCategoryHierarchyNode> nodes =
                hierarchyNodeRepository.findActiveTreeByRootLowCategoryId(rootLowCategoryId);

        LowCategoryHierarchyResponse response = new LowCategoryHierarchyResponse();
        response.setRootLowCategoryId(rootLowCategoryId);
        response.setNodes(nodes.stream()
                .map(this::mapNodeToResponse)
                .collect(Collectors.toList()));
        return response;
    }

    @Transactional
    public LowCategoryHierarchyResponse saveHierarchy(LowCategoryHierarchySaveRequest request) {
        if (request == null || request.getRootLowCategoryId() == null) {
            throw new IllegalArgumentException("Asosiy xizmat ID yuborilishi shart");
        }
        final Long rootLowCategoryId = request.getRootLowCategoryId();
        validateRootLowCategory(rootLowCategoryId);

        List<LowCategoryHierarchyNodeRequest> requestedNodes =
                request.getNodes() == null ? Collections.emptyList() : request.getNodes();

        // Oldingi versiyani aktiv emas holatga o'tkazamiz.
        List<LowCategoryHierarchyNode> existing =
                hierarchyNodeRepository.findAllNotDeletedByRootLowCategoryId(rootLowCategoryId);
        if (!existing.isEmpty()) {
            existing.forEach(node -> node.setIsActive(0));
            hierarchyNodeRepository.saveAll(existing);
        }

        if (requestedNodes.isEmpty()) {
            LowCategoryHierarchyResponse emptyResponse = new LowCategoryHierarchyResponse();
            emptyResponse.setRootLowCategoryId(rootLowCategoryId);
            emptyResponse.setNodes(Collections.emptyList());
            return emptyResponse;
        }

        Map<String, LowCategoryHierarchyNodeRequest> byClientId = new LinkedHashMap<>();
        for (LowCategoryHierarchyNodeRequest node : requestedNodes) {
            String clientNodeId = normalizeClientId(node.getClientNodeId());
            if (clientNodeId == null) {
                throw new IllegalArgumentException("Har bir node uchun clientNodeId bo'lishi shart");
            }
            if (byClientId.containsKey(clientNodeId)) {
                throw new IllegalArgumentException("Takror clientNodeId topildi: " + clientNodeId);
            }
            if (node.getLowCategoryId() == null) {
                throw new IllegalArgumentException("Har bir node uchun lowCategoryId bo'lishi shart");
            }
            validateLowCategory(node.getLowCategoryId());
            byClientId.put(clientNodeId, node);
        }

        for (Map.Entry<String, LowCategoryHierarchyNodeRequest> entry : byClientId.entrySet()) {
            String parentClientId = normalizeClientId(entry.getValue().getParentClientNodeId());
            if (parentClientId == null) {
                continue;
            }
            if (!byClientId.containsKey(parentClientId)) {
                throw new IllegalArgumentException(
                        "parentClientNodeId topilmadi: " + parentClientId + " (node: " + entry.getKey() + ")"
                );
            }
            if (entry.getKey().equals(parentClientId)) {
                throw new IllegalArgumentException("Node o'zini parent qilib bo'lmaydi: " + entry.getKey());
            }
        }

        Map<String, LowCategoryHierarchyNode> savedByClientId = new HashMap<>();
        Set<String> remaining = new LinkedHashSet<>(byClientId.keySet());

        while (!remaining.isEmpty()) {
            boolean progressed = false;
            Iterator<String> iterator = remaining.iterator();

            while (iterator.hasNext()) {
                String clientId = iterator.next();
                LowCategoryHierarchyNodeRequest requestNode = byClientId.get(clientId);
                String parentClientId = normalizeClientId(requestNode.getParentClientNodeId());

                if (parentClientId != null && !savedByClientId.containsKey(parentClientId)) {
                    continue;
                }

                LowCategoryHierarchyNode entity = new LowCategoryHierarchyNode();
                entity.setRootLowCategoryId(rootLowCategoryId);
                entity.setParentNodeId(parentClientId == null
                        ? null
                        : savedByClientId.get(parentClientId).getId());
                entity.setLowCategoryId(requestNode.getLowCategoryId());
                entity.setOrderPosition(normalizeOrderPosition(requestNode.getOrderPosition()));
                entity.setDaysAfter(normalizeDaysAfter(requestNode.getDaysAfter()));
                entity.setIsActive(normalizeIsActive(requestNode.getIsActive()));

                LowCategoryHierarchyNode saved = hierarchyNodeRepository.save(entity);
                savedByClientId.put(clientId, saved);
                iterator.remove();
                progressed = true;
            }

            if (!progressed) {
                throw new IllegalArgumentException("Ierarxiyada parent-child bog'lanishda cycle yoki xatolik bor");
            }
        }

        LowCategoryHierarchyResponse response = new LowCategoryHierarchyResponse();
        response.setRootLowCategoryId(rootLowCategoryId);
        response.setNodes(savedByClientId.values().stream()
                .sorted(Comparator.comparing(LowCategoryHierarchyNode::getOrderPosition)
                        .thenComparing(LowCategoryHierarchyNode::getId))
                .map(this::mapNodeToResponse)
                .collect(Collectors.toList()));
        return response;
    }

    private LowCategoryHierarchyNodeResponse mapNodeToResponse(LowCategoryHierarchyNode node) {
        LowCategoryHierarchyNodeResponse dto = new LowCategoryHierarchyNodeResponse();
        dto.setId(node.getId());
        dto.setRootLowCategoryId(node.getRootLowCategoryId());
        dto.setParentNodeId(node.getParentNodeId());
        dto.setLowCategoryId(node.getLowCategoryId());
        dto.setOrderPosition(node.getOrderPosition());
        dto.setDaysAfter(node.getDaysAfter());
        dto.setIsActive(node.getIsActive());
        return dto;
    }

    private void validateRootLowCategory(Long rootLowCategoryId) {
        if (rootLowCategoryId == null) {
            throw new IllegalArgumentException("Asosiy xizmat ID yuborilishi shart");
        }
        validateLowCategory(rootLowCategoryId);
    }

    private void validateLowCategory(Long lowCategoryId) {
        boolean exists = lowCategoryRepository.findActiveById(lowCategoryId).isPresent();
        if (!exists) {
            throw new IllegalArgumentException("Mavjud bo'lmagan lowCategoryId: " + lowCategoryId);
        }
    }

    private String normalizeClientId(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private int normalizeOrderPosition(Integer raw) {
        if (raw == null || raw <= 0) return 1;
        return raw;
    }

    private int normalizeDaysAfter(Integer raw) {
        if (raw == null || raw <= 0) {
            throw new IllegalArgumentException("DAYS_AFTER musbat butun son bo'lishi shart");
        }
        return raw;
    }

    private int normalizeIsActive(Integer raw) {
        return (raw != null && raw == 0) ? 0 : 1;
    }
}
