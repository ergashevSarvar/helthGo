import React, { useEffect, useRef, useState } from 'react';
import { Fab } from '@mui/material';

const DraggableFab = ({
    onClick,
    children,
    fabSize = 45,
    offset = 24,
    sx,
    ...props
}) => {
    const fabRef = useRef(null);
    const isDragging = useRef(false);
    const pendingDrag = useRef(false);
    const dragged = useRef(false);
    const dragOffset = useRef({ x: 0, y: 0 });
    const startPointer = useRef({ x: 0, y: 0 });
    const DRAG_THRESHOLD = 20;

    const getViewportSize = () => {
        if (typeof window === 'undefined') {
            return { width: 0, height: 0 };
        }
        const width = document.documentElement?.clientWidth || window.innerWidth;
        const height = document.documentElement?.clientHeight || window.innerHeight;
        return { width, height };
    };

    const [position, setPosition] = useState(() => ({
        x: null,
        y: null,
        anchored: true,
    }));

    useEffect(() => {
        const handleMove = (event) => {
            if (!pendingDrag.current && !isDragging.current) return;

            if (!isDragging.current) {
                const deltaX = event.clientX - startPointer.current.x;
                const deltaY = event.clientY - startPointer.current.y;
                const distance = Math.hypot(deltaX, deltaY);
                if (distance < DRAG_THRESHOLD) return;
                isDragging.current = true;
                dragged.current = true;
            }

            const nextX = event.clientX - dragOffset.current.x;
            const nextY = event.clientY - dragOffset.current.y;
            const { width, height } = getViewportSize();
            const maxX = width - fabSize;
            const maxY = height - fabSize;

            setPosition((prev) => ({
                ...prev,
                anchored: false,
                x: Math.max(0, Math.min(nextX, maxX)),
                y: Math.max(0, Math.min(nextY, maxY)),
            }));
        };

        const handleUp = () => {
            isDragging.current = false;
            pendingDrag.current = false;
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
        };
    }, [fabSize]);

    useEffect(() => {
        const handleResize = () => {
            if (isDragging.current) return;
            setPosition((prev) => {
                if (prev.anchored) {
                    return prev;
                }
                const { width, height } = getViewportSize();
                const maxX = width - fabSize;
                const maxY = height - fabSize;
                return {
                    ...prev,
                    x: Math.max(0, Math.min(prev.x, maxX)),
                    y: Math.max(0, Math.min(prev.y, maxY)),
                };
            });
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [fabSize]);

    const handleMouseDown = (event) => {
        const rect = fabRef.current?.getBoundingClientRect();
        if (!rect) return;
        dragged.current = false;
        pendingDrag.current = true;
        dragOffset.current = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
        startPointer.current = { x: event.clientX, y: event.clientY };
    };

    const handleClick = (event) => {
        if (dragged.current) {
            event.preventDefault();
            return;
        }
        onClick?.(event);
    };

    return (
        <Fab
            ref={fabRef}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
            sx={[
                {
                    position: 'fixed',
                    right: position.anchored ? offset : 'auto',
                    bottom: position.anchored ? offset : 'auto',
                    left: position.anchored ? 'auto' : position.x,
                    top: position.anchored ? 'auto' : position.y,
                    width: fabSize,
                    height: fabSize,
                    minWidth: fabSize,
                    minHeight: fabSize,
                    zIndex: 1000,
                },
                sx,
            ]}
            {...props}
        >
            {children}
        </Fab>
    );
};

export default DraggableFab;
