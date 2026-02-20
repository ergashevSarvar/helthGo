import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Autocomplete,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {
    AccountTree as HierarchyIcon,
    Add as AddIcon,
    Close as CloseIcon,
    DeleteOutline as DeleteIcon,
    Save as SaveIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import {
    ReactFlow,
    Background,
    Controls,
    Handle,
    MarkerType,
    Position,
} from '@xyflow/react';
import dagre from 'dagre';
import { lowCategoryAPI } from '../api/categories';
import '@xyflow/react/dist/style.css';

const NODE_WIDTH = 280;
const NODE_HEIGHT = 145;
const DIALOG_TEXT = {
    uz: {
        title: 'Хизмат иерархияси',
        rootService: 'Асосий хизмат',
        linkedService: 'Боғланган хизмат',
        day: 'Кун',
        dayLower: 'кун',
        selectedNode: 'Танланган нод',
        rootBadge: 'Root',
        childBadge: 'Child',
        childrenBadge: (count) => `Child: ${count}`,
        addSection: 'Янги хизмат улаш',
        addToSelected: "Танланган нодга қўшиш",
        editSection: 'Нодни таҳрирлаш',
        servicePick: 'Хизматдан танлаш',
        serviceSelect: 'Хизмат танланг',
        updateNode: 'Нодни янгилаш',
        deleteNode: "Нодни ўчириш",
        addChildTitle: 'Фарзанд хизмат қўшиш',
        parentLabel: 'Ота-нод',
        serviceRequired: 'Хизмат танлаш мажбурий',
        parentRequired: 'Аввал ота-нодни танланг',
        dayPositiveRequired: 'Кун майдонига мусбат бутун сон киритинг',
        nodeUpdated: 'Нод янгиланди',
        saved: 'Иерархия сақланди',
        loadFailed: 'Ierarxiyani yuklashda xatolik yuz berdi',
        saveFailed: 'Ierarxiyani saqlashda xatolik yuz berdi',
        invalidTreeNode: 'Ierarxiyada parent bilan boglanmagan node bor',
        eachChildMustHaveService: 'Ҳар бир фарзанд нод учун мавжуд хизмат танланиши шарт',
        serviceFallback: (id) => `Хизмат #${id}`,
        serviceUnselected: 'Хизмат танланмаган',
        searchPlaceholder: 'Қидириш...',
        cancel: 'Бекор қилиш',
        save: 'Сақлаш',
        add: "Қўшиш",
    },
    ru: {
        title: 'Иерархия услуг',
        rootService: 'Основная услуга',
        linkedService: 'Связанная услуга',
        day: 'День',
        dayLower: 'день',
        selectedNode: 'Выбранный узел',
        rootBadge: 'Root',
        childBadge: 'Child',
        childrenBadge: (count) => `Child: ${count}`,
        addSection: 'Добавить услугу',
        addToSelected: 'Добавить к выбранному узлу',
        editSection: 'Редактирование узла',
        servicePick: 'Выбрать из услуг',
        serviceSelect: 'Выберите услугу',
        updateNode: 'Обновить узел',
        deleteNode: 'Удалить узел',
        addChildTitle: 'Добавить дочернюю услугу',
        parentLabel: 'Родительский узел',
        serviceRequired: 'Выбор услуги обязателен',
        parentRequired: 'Сначала выберите родительский узел',
        dayPositiveRequired: 'Введите положительное целое число в поле дней',
        nodeUpdated: 'Узел обновлен',
        saved: 'Иерархия сохранена',
        loadFailed: 'Ошибка при загрузке иерархии',
        saveFailed: 'Ошибка при сохранении иерархии',
        invalidTreeNode: 'В иерархии есть узел без связи с родителем',
        eachChildMustHaveService: 'Для каждого дочернего узла выберите существующую услугу',
        serviceFallback: (id) => `Услуга #${id}`,
        serviceUnselected: 'Услуга не выбрана',
        searchPlaceholder: 'Поиск...',
        cancel: 'Отмена',
        save: 'Сохранить',
        add: 'Добавить',
    },
};

const sanitizeInteger = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) return null;
    return parsed;
};

const getServiceName = (service, language = 'uz') => {
    if (!service) return '';
    const useRussian = language === 'ru';
    return useRussian
        ? (service.nameRu || service.nameUz || '')
        : (service.nameUz || service.nameRu || '');
};

const createRootNode = (service, language = 'uz') => ({
    id: `root-${service.id}`,
    serviceId: String(service.id),
    amount: '',
    isRoot: true,
    fallbackLabel: getServiceName(service, language) || `${service.id}`,
});

const collectSubtreeNodeIds = (nodeId, edges) => {
    const adjacency = new Map();
    edges.forEach((edge) => {
        if (!adjacency.has(edge.source)) {
            adjacency.set(edge.source, []);
        }
        adjacency.get(edge.source).push(edge.target);
    });

    const queue = [nodeId];
    const visited = new Set();
    while (queue.length > 0) {
        const current = queue.shift();
        if (!current || visited.has(current)) continue;
        visited.add(current);
        const children = adjacency.get(current) || [];
        children.forEach((childId) => {
            if (!visited.has(childId)) queue.push(childId);
        });
    }
    return visited;
};

const layoutNodes = (nodes, edges) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({
        rankdir: 'TB',
        nodesep: 36,
        ranksep: 88,
        marginx: 24,
        marginy: 24,
    });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    return nodes.map((node) => {
        const position = dagreGraph.node(node.id);
        return {
            ...node,
            position: {
                x: position.x - NODE_WIDTH / 2,
                y: position.y - NODE_HEIGHT / 2,
            },
        };
    });
};

const ServiceNode = ({ id, data, selected }) => (
    <Box
        sx={{
            width: NODE_WIDTH,
            borderRadius: '14px',
            border: selected
                ? `2px solid ${data.isRoot ? '#0EA5E9' : '#2563EB'}`
                : `1px solid ${data.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(30,41,59,0.14)'}`,
            background: data.isRoot
                ? 'linear-gradient(135deg, #0369A1 0%, #0EA5E9 100%)'
                : (data.isDark
                    ? 'linear-gradient(145deg, rgba(15,23,42,0.95) 0%, rgba(30,41,59,0.9) 100%)'
                    : 'linear-gradient(145deg, #ffffff 0%, #F8FAFC 100%)'),
            color: data.isRoot ? '#ffffff' : 'text.primary',
            boxShadow: data.isRoot
                ? '0 12px 32px rgba(14, 165, 233, 0.35)'
                : (data.isDark
                    ? '0 10px 26px rgba(2, 6, 23, 0.42)'
                    : '0 10px 26px rgba(15, 23, 42, 0.12)'),
            p: 1.5,
            backdropFilter: 'blur(8px)',
        }}
    >
        <Handle
            type="target"
            position={Position.Top}
            style={{
                opacity: data.isRoot ? 0 : 1,
                width: 10,
                height: 10,
                border: 0,
                background: '#38BDF8',
            }}
        />

        <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="flex-start">
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="caption" sx={{ opacity: data.isRoot ? 0.95 : 0.72 }}>
                    {data.isRoot ? data.labels.rootService : data.labels.linkedService}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        mt: 0.3,
                        fontWeight: 700,
                        lineHeight: 1.25,
                        wordBreak: 'break-word',
                    }}
                >
                    {data.label}
                </Typography>
            </Box>
            <Stack direction="row" spacing={0.5}>
                {!data.isRoot && (
                    <IconButton
                        size="small"
                        onClick={(event) => {
                            event.stopPropagation();
                            data.onDeleteNode(id);
                        }}
                        sx={{
                            bgcolor: data.isDark ? 'rgba(248, 113, 113, 0.12)' : 'rgba(254, 226, 226, 0.9)',
                            '&:hover': {
                                bgcolor: data.isDark ? 'rgba(248, 113, 113, 0.2)' : 'rgba(254, 202, 202, 0.95)',
                            },
                        }}
                    >
                        <DeleteIcon fontSize="small" sx={{ color: '#EF4444' }} />
                    </IconButton>
                )}
                <IconButton
                    size="small"
                    onClick={(event) => {
                        event.stopPropagation();
                        data.onOpenAddChildDialog(id);
                    }}
                    sx={{
                        bgcolor: data.isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(224, 242, 254, 0.95)',
                        '&:hover': {
                            bgcolor: data.isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(186, 230, 253, 1)',
                        },
                    }}
                >
                    <AddIcon fontSize="small" sx={{ color: '#0284C7' }} />
                </IconButton>
            </Stack>
        </Stack>

        {!data.isRoot && (
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.4 }}>
                <Typography variant="caption" sx={{ opacity: data.isDark ? 0.78 : 0.65 }}>
                    {data.labels.day}
                </Typography>
                <TextField
                    className="nodrag"
                    size="small"
                    type="text"
                    value={data.amount ?? ''}
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => data.onAmountChange(id, event.target.value)}
                    placeholder="1"
                    sx={{
                        width: 96,
                        '& .MuiInputBase-root': {
                            height: 30,
                            bgcolor: data.isDark ? 'rgba(15, 23, 42, 0.36)' : 'rgba(255,255,255,0.9)',
                            borderRadius: '8px',
                        },
                    }}
                    inputProps={{
                        inputMode: 'numeric',
                        pattern: '[0-9]*',
                    }}
                />
            </Stack>
        )}

        <Handle
            type="source"
            position={Position.Bottom}
            style={{
                width: 10,
                height: 10,
                border: 0,
                background: '#0284C7',
            }}
        />
    </Box>
);

export default function ServiceHierarchyDialog({
    open,
    onClose,
    currentService,
    allServices = [],
    language = 'uz',
    isDark = false,
}) {
    const langKey = useMemo(
        () => (String(language || '').toLowerCase().startsWith('ru') ? 'ru' : 'uz'),
        [language]
    );
    const tr = DIALOG_TEXT[langKey];
    const [graphNodes, setGraphNodes] = useState([]);
    const [graphEdges, setGraphEdges] = useState([]);
    const [selectedNodeId, setSelectedNodeId] = useState('');
    const [addChildDialogOpen, setAddChildDialogOpen] = useState(false);
    const [parentForAddId, setParentForAddId] = useState('');
    const [addChildService, setAddChildService] = useState(null);
    const [addChildDays, setAddChildDays] = useState('1');
    const [editService, setEditService] = useState(null);
    const [editDays, setEditDays] = useState('');
    const [loadingHierarchy, setLoadingHierarchy] = useState(false);
    const [savingHierarchy, setSavingHierarchy] = useState(false);

    const getNodeLabel = useCallback((node) => {
        if (!node) return '';
        const service = allServices.find((item) => String(item.id) === String(node.serviceId));
        if (service) return getServiceName(service, language);
        if (node.fallbackLabel && node.fallbackLabel.trim()) return node.fallbackLabel.trim();
        if (node.serviceId) return tr.serviceFallback(node.serviceId);
        return tr.serviceUnselected;
    }, [allServices, language, tr]);

    const buildGraphFromResponse = useCallback((responseNodes) => {
        if (!currentService?.id) {
            return { nodes: [], edges: [] };
        }

        const rootNode = createRootNode(currentService, language);
        if (!Array.isArray(responseNodes) || responseNodes.length === 0) {
            return { nodes: [rootNode], edges: [] };
        }

        const childNodes = responseNodes
            .filter((node) => node && node.id != null && node.lowCategoryId != null)
            .map((node) => {
                const serviceId = String(node.lowCategoryId);
                const knownService = allServices.find((item) => String(item.id) === serviceId);
                const fallbackLabel = knownService
                    ? getServiceName(knownService, language)
                    : tr.serviceFallback(serviceId);

                return {
                    id: `db-node-${node.id}`,
                    dbId: node.id,
                    parentDbId: node.parentNodeId ?? null,
                    serviceId,
                    amount: String(node.daysAfter ?? ''),
                    isRoot: false,
                    fallbackLabel,
                };
            });

        const nodeIdByDbId = new Map(childNodes.map((node) => [node.dbId, node.id]));
        const edges = childNodes.map((node, index) => {
            const source = node.parentDbId == null
                ? rootNode.id
                : nodeIdByDbId.get(node.parentDbId);

            return {
                id: `edge-${source || rootNode.id}-${node.id}-${index}`,
                source: String(source || rootNode.id),
                target: node.id,
            };
        });

        return {
            nodes: [rootNode, ...childNodes],
            edges,
        };
    }, [currentService, language, allServices, tr]);

    useEffect(() => {
        if (!open || !currentService?.id) return;

        const rootNode = createRootNode(currentService, language);
        setGraphNodes([rootNode]);
        setGraphEdges([]);
        setSelectedNodeId(rootNode.id);
        setAddChildDialogOpen(false);
        setParentForAddId('');
        setAddChildService(null);
        setAddChildDays('1');
        setEditService(null);
        setEditDays('');
        setLoadingHierarchy(true);

        let cancelled = false;
        const loadHierarchy = async () => {
            try {
                const response = await lowCategoryAPI.getHierarchy(currentService.id);
                if (cancelled) return;

                if (response?.data?.resultCode !== 0) {
                    toast.error(response?.data?.resultNote || tr.loadFailed);
                    return;
                }

                const initial = buildGraphFromResponse(response?.data?.data?.nodes || []);
                setGraphNodes(initial.nodes);
                setGraphEdges(initial.edges);
                setSelectedNodeId(initial.nodes[0]?.id || '');
            } catch (error) {
                console.error('Hierarchy load error:', error);
                if (!cancelled) {
                    toast.error(tr.loadFailed);
                }
            } finally {
                if (!cancelled) {
                    setLoadingHierarchy(false);
                }
            }
        };

        loadHierarchy();

        return () => {
            cancelled = true;
        };
    }, [open, currentService, language, buildGraphFromResponse, tr]);

    const handleOpenAddChildDialog = useCallback((nodeId) => {
        const parentNode = graphNodes.find((node) => node.id === nodeId);
        if (!parentNode) return;
        setSelectedNodeId(nodeId);
        setParentForAddId(nodeId);
        setAddChildService(null);
        setAddChildDays('1');
        setAddChildDialogOpen(true);
    }, [graphNodes]);

    const handleCloseAddChildDialog = useCallback(() => {
        setAddChildDialogOpen(false);
    }, []);

    const handleAmountChange = useCallback((nodeId, value) => {
        if (value !== '' && !/^\d+$/.test(value)) return;
        setGraphNodes((prev) => prev.map((node) => (
            node.id === nodeId
                ? { ...node, amount: value }
                : node
        )));
    }, []);

    const handleDeleteNode = useCallback((nodeId) => {
        const rootNode = graphNodes.find((node) => node.isRoot);
        if (!rootNode || nodeId === rootNode.id) return;

        const subtreeIds = collectSubtreeNodeIds(nodeId, graphEdges);
        setGraphNodes((prev) => prev.filter((node) => !subtreeIds.has(node.id)));
        setGraphEdges((prev) => prev.filter(
            (edge) => !subtreeIds.has(edge.source) && !subtreeIds.has(edge.target)
        ));

        if (subtreeIds.has(selectedNodeId)) {
            setSelectedNodeId(rootNode.id);
        }
    }, [graphNodes, graphEdges, selectedNodeId]);

    const selectedNode = useMemo(() => (
        graphNodes.find((node) => node.id === selectedNodeId) || graphNodes[0] || null
    ), [graphNodes, selectedNodeId]);

    const selectedNodeLabel = selectedNode ? getNodeLabel(selectedNode) : '';

    useEffect(() => {
        if (!selectedNode || selectedNode.isRoot) {
            setEditService(null);
            setEditDays('');
            return;
        }
        const linkedService = allServices.find((item) => String(item.id) === String(selectedNode.serviceId)) || null;
        setEditService(linkedService);
        setEditDays(String(selectedNode.amount ?? ''));
    }, [selectedNodeId, selectedNode, allServices]);

    const handleAddChild = useCallback(() => {
        const parentNode = graphNodes.find((node) => node.id === parentForAddId);
        if (!parentNode) {
            toast.error(tr.parentRequired);
            return;
        }
        const normalizedAmount = sanitizeInteger(addChildDays);
        if (!normalizedAmount) {
            toast.error(tr.dayPositiveRequired);
            return;
        }

        if (!addChildService?.id) {
            toast.error(tr.serviceRequired);
            return;
        }

        const selectedServiceId = String(addChildService.id);
        const fallbackLabel =
            getServiceName(addChildService, language) ||
            tr.serviceFallback(selectedServiceId);

        const newNodeId = `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const newNode = {
            id: newNodeId,
            serviceId: selectedServiceId,
            amount: String(normalizedAmount),
            isRoot: false,
            fallbackLabel,
        };
        const newEdge = {
            id: `edge-${parentNode.id}-${newNodeId}`,
            source: parentNode.id,
            target: newNodeId,
        };

        setGraphNodes((prev) => [...prev, newNode]);
        setGraphEdges((prev) => [...prev, newEdge]);
        // Parent selected holatda qoladi - shu bilan bitta nodega ketma-ket bir nechta child qo'shish oson bo'ladi.
        setSelectedNodeId(parentNode.id);
        handleCloseAddChildDialog();
    }, [
        graphNodes,
        parentForAddId,
        addChildService,
        addChildDays,
        language,
        handleCloseAddChildDialog,
        tr,
    ]);

    const handleUpdateSelectedNode = useCallback(() => {
        if (!selectedNode || selectedNode.isRoot) return;
        const normalizedDays = sanitizeInteger(editDays);
        if (!normalizedDays) {
            toast.error(tr.dayPositiveRequired);
            return;
        }
        if (!editService?.id) {
            toast.error(tr.serviceRequired);
            return;
        }

        const chosenServiceId = String(editService.id);
        const fallbackLabel =
            getServiceName(editService, language) ||
            tr.serviceFallback(chosenServiceId);

        setGraphNodes((prev) => prev.map((node) => (
            node.id === selectedNode.id
                ? {
                    ...node,
                    serviceId: chosenServiceId,
                    amount: String(normalizedDays),
                    fallbackLabel,
                }
                : node
        )));
        toast.success(tr.nodeUpdated);
    }, [selectedNode, editDays, editService, language, tr]);

    const saveHierarchy = useCallback(async () => {
        if (!currentService?.id) return;

        const validServiceIds = new Set(allServices.map((item) => String(item.id)));
        const childNodes = graphNodes.filter((node) => !node.isRoot);
        const incomingEdgesCount = new Map();

        graphEdges.forEach((edge) => {
            const current = incomingEdgesCount.get(edge.target) || 0;
            incomingEdgesCount.set(edge.target, current + 1);
        });

        const disconnectedNode = childNodes.find((node) => !incomingEdgesCount.has(node.id));
        if (disconnectedNode) {
            toast.error(`${tr.invalidTreeNode} (${getNodeLabel(disconnectedNode)})`);
            return;
        }

        const multiParentNode = childNodes.find((node) => (incomingEdgesCount.get(node.id) || 0) > 1);
        if (multiParentNode) {
            toast.error(`${tr.invalidTreeNode} (${getNodeLabel(multiParentNode)})`);
            return;
        }

        const invalidNode = childNodes.find((node) => (
            !node.serviceId || !validServiceIds.has(String(node.serviceId))
        ));
        if (invalidNode) {
            toast.error(`${tr.eachChildMustHaveService} (${getNodeLabel(invalidNode)})`);
            return;
        }

        const nodeById = new Map(graphNodes.map((node) => [node.id, node]));
        const siblingOrder = new Map();
        const payloadNodes = [];

        for (const edge of graphEdges) {
            const parentNode = nodeById.get(edge.source);
            const childNode = nodeById.get(edge.target);
            if (!parentNode || !childNode || childNode.isRoot) continue;

            const normalizedDays = sanitizeInteger(childNode.amount);
            if (!normalizedDays) {
                toast.error(tr.dayPositiveRequired);
                return;
            }

            const parentKey = edge.source;
            const orderPosition = (siblingOrder.get(parentKey) || 0) + 1;
            siblingOrder.set(parentKey, orderPosition);

            payloadNodes.push({
                clientNodeId: childNode.id,
                parentClientNodeId: parentNode.isRoot ? null : parentNode.id,
                lowCategoryId: Number(childNode.serviceId),
                orderPosition,
                daysAfter: normalizedDays,
                isActive: 1,
            });
        }

        if (payloadNodes.length !== childNodes.length) {
            toast.error(tr.invalidTreeNode);
            return;
        }

        setSavingHierarchy(true);
        try {
            const response = await lowCategoryAPI.saveHierarchy({
                rootLowCategoryId: Number(currentService.id),
                nodes: payloadNodes,
            });

            if (response?.data?.resultCode !== 0) {
                toast.error(response?.data?.resultNote || tr.saveFailed);
                return;
            }

            toast.success(tr.saved);
            onClose?.();
        } catch (error) {
            console.error('Hierarchy save error:', error);
            toast.error(tr.saveFailed);
        } finally {
            setSavingHierarchy(false);
        }
    }, [currentService?.id, allServices, graphNodes, graphEdges, tr, getNodeLabel, onClose]);

    const nodeTypes = useMemo(() => ({ serviceNode: ServiceNode }), []);

    const flowNodes = useMemo(() => {
        const plainNodes = graphNodes.map((node) => ({
            id: node.id,
            type: 'serviceNode',
            selected: node.id === selectedNodeId,
            data: {
                label: getNodeLabel(node),
                amount: node.amount ?? '',
                isRoot: node.isRoot,
                isDark,
                labels: {
                    rootService: tr.rootService,
                    linkedService: tr.linkedService,
                    day: tr.day,
                },
                onOpenAddChildDialog: handleOpenAddChildDialog,
                onDeleteNode: handleDeleteNode,
                onAmountChange: handleAmountChange,
            },
            position: { x: 0, y: 0 },
        }));

        return layoutNodes(plainNodes, graphEdges);
    }, [
        graphNodes,
        graphEdges,
        selectedNodeId,
        getNodeLabel,
        isDark,
        handleOpenAddChildDialog,
        handleDeleteNode,
        handleAmountChange,
        tr,
    ]);

    const amountByNodeId = useMemo(() => (
        new Map(graphNodes.map((node) => [node.id, node.amount]))
    ), [graphNodes]);

    const flowEdges = useMemo(() => (
        graphEdges.map((edge, index) => ({
            id: edge.id || `edge-${index}`,
            source: edge.source,
            target: edge.target,
            type: 'smoothstep',
            animated: false,
            label: amountByNodeId.get(edge.target)
                ? `${amountByNodeId.get(edge.target)} ${tr.dayLower}`
                : '',
            labelStyle: {
                fill: isDark ? '#E2E8F0' : '#0F172A',
                fontWeight: 700,
            },
            labelBgStyle: {
                fill: isDark ? 'rgba(15, 23, 42, 0.86)' : 'rgba(241, 245, 249, 0.94)',
                fillOpacity: 1,
            },
            style: {
                stroke: isDark ? '#38BDF8' : '#0284C7',
                strokeWidth: 2,
            },
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 18,
                height: 18,
                color: isDark ? '#38BDF8' : '#0284C7',
            },
        }))
    ), [graphEdges, amountByNodeId, isDark, tr]);

    const selectedChildrenCount = selectedNode
        ? graphEdges.filter((edge) => edge.source === selectedNode.id).length
        : 0;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xl"
            PaperProps={{
                sx: {
                    borderRadius: '18px',
                    overflow: 'hidden',
                    backgroundImage: 'none',
                },
            }}
        >
            <DialogTitle
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    py: 1.6,
                    px: 2,
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'}`,
                }}
            >
                <Stack direction="row" spacing={1.2} alignItems="center">
                    <HierarchyIcon color="primary" />
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                            {tr.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {currentService ? getServiceName(currentService, language) : ''}
                        </Typography>
                    </Box>
                </Stack>
                <IconButton onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        height: { xs: 'calc(100vh - 210px)', md: '72vh' },
                    }}
                >
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: { xs: 360, md: '100%' },
                            borderRight: { xs: 'none', md: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'}` },
                            borderBottom: { xs: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'}`, md: 'none' },
                            background: isDark
                                ? 'linear-gradient(180deg, rgba(2,6,23,0.72) 0%, rgba(15,23,42,0.62) 100%)'
                                : 'linear-gradient(180deg, #F8FAFC 0%, #EFF6FF 100%)',
                        }}
                    >
                        <ReactFlow
                            nodes={flowNodes}
                            edges={flowEdges}
                            nodeTypes={nodeTypes}
                            fitView
                            nodesDraggable={false}
                            nodesConnectable={false}
                            elementsSelectable
                            proOptions={{ hideAttribution: true }}
                            onNodeClick={(event, node) => setSelectedNodeId(node.id)}
                            fitViewOptions={{ padding: 0.25 }}
                        >
                            <Background gap={18} size={1.2} />
                            <Controls showInteractive={false} />
                        </ReactFlow>
                    </Box>

                    <Box
                        sx={{
                            width: { xs: '100%', md: 360 },
                            p: 2.4,
                            overflowY: 'auto',
                        }}
                    >
                        <Typography variant="subtitle2" color="text.secondary">
                            {tr.selectedNode}
                        </Typography>
                        <Typography variant="h6" sx={{ mt: 0.4, fontWeight: 700 }}>
                            {selectedNodeLabel || '-'}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                            <Chip
                                size="small"
                                label={selectedNode?.isRoot ? tr.rootBadge : tr.childBadge}
                                color={selectedNode?.isRoot ? 'info' : 'default'}
                                variant={selectedNode?.isRoot ? 'filled' : 'outlined'}
                            />
                            <Chip
                                size="small"
                                label={tr.childrenBadge(selectedChildrenCount)}
                                variant="outlined"
                            />
                        </Stack>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                            {tr.addSection}
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            fullWidth
                            sx={{ mt: 1.25, textTransform: 'none', fontWeight: 600 }}
                            onClick={() => selectedNode && handleOpenAddChildDialog(selectedNode.id)}
                            disabled={!selectedNode || loadingHierarchy || savingHierarchy}
                        >
                            {tr.addToSelected}
                        </Button>

                        {!selectedNode?.isRoot && (
                            <>
                                <Divider sx={{ my: 2 }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                    {tr.editSection}
                                </Typography>
                                <Autocomplete
                                    size="small"
                                    options={allServices}
                                    disableClearable
                                    value={editService}
                                    onChange={(event, newValue) => {
                                        setEditService(newValue);
                                    }}
                                    getOptionLabel={(option) => {
                                        if (!option || typeof option === 'string') return '';
                                        return getServiceName(option, language) || tr.serviceFallback(option.id);
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label={tr.servicePick}
                                            placeholder={tr.searchPlaceholder}
                                        />
                                    )}
                                />
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={tr.day}
                                    placeholder="1"
                                    value={editDays}
                                    onChange={(event) => {
                                        const next = event.target.value;
                                        if (next !== '' && !/^\d+$/.test(next)) return;
                                        setEditDays(next);
                                    }}
                                    sx={{ mt: 1.25 }}
                                    inputProps={{
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*',
                                    }}
                                />
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    sx={{ mt: 1.25, textTransform: 'none', fontWeight: 600 }}
                                    onClick={handleUpdateSelectedNode}
                                    disabled={loadingHierarchy || savingHierarchy}
                                >
                                    {tr.updateNode}
                                </Button>
                            </>
                        )}

                        {!selectedNode?.isRoot && (
                            <Button
                                variant="outlined"
                                color="error"
                                startIcon={<DeleteIcon />}
                                fullWidth
                                sx={{ mt: 1.25, textTransform: 'none' }}
                                onClick={() => handleDeleteNode(selectedNode.id)}
                                disabled={loadingHierarchy || savingHierarchy}
                            >
                                {tr.deleteNode}
                            </Button>
                        )}
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 2,
                    py: 1.5,
                    borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'}`,
                }}
            >
                <Button onClick={onClose}>{tr.cancel}</Button>
                <Button
                    onClick={saveHierarchy}
                    variant="contained"
                    startIcon={<SaveIcon />}
                    disabled={loadingHierarchy || savingHierarchy}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                    {tr.save}
                </Button>
            </DialogActions>

            <Dialog
                open={addChildDialogOpen}
                onClose={handleCloseAddChildDialog}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>{tr.addChildTitle}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {tr.parentLabel}: {
                            getNodeLabel(graphNodes.find((node) => node.id === parentForAddId))
                        }
                    </Typography>
                    <Autocomplete
                        size="small"
                        options={allServices}
                        disableClearable
                        value={addChildService}
                        onChange={(event, newValue) => {
                            setAddChildService(newValue);
                        }}
                        getOptionLabel={(option) => {
                            if (!option || typeof option === 'string') return '';
                            return getServiceName(option, language) || tr.serviceFallback(option.id);
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label={tr.serviceSelect}
                                placeholder={tr.searchPlaceholder}
                            />
                        )}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        label={tr.day}
                        placeholder="1"
                        value={addChildDays}
                        onChange={(event) => {
                            const next = event.target.value;
                            if (next !== '' && !/^\d+$/.test(next)) return;
                            setAddChildDays(next);
                        }}
                        sx={{ mt: 1.5 }}
                        inputProps={{
                            inputMode: 'numeric',
                            pattern: '[0-9]*',
                        }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddChildDialog} disabled={savingHierarchy}>{tr.cancel}</Button>
                    <Button variant="contained" onClick={handleAddChild} disabled={loadingHierarchy || savingHierarchy}>
                        {tr.add}
                    </Button>
                </DialogActions>
            </Dialog>
        </Dialog>
    );
}
