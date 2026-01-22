import React, { useEffect, useRef, useState } from 'react';
import { Fab } from '@mui/material';

const DraggableFab = ({
    onClick,
    children,
    fabSize = 64,
    offset = 24,
    sx,
    ...props
}) => {
    const fabRef = useRef(null);
    const isDragging = useRef(false);
    const dragged = useRef(false);
    const dragOffset = useRef({ x: 0, y: 0 });

    const getDefaultPosition = () => {
        if (typeof window === 'undefined') {
            return { x: offset, y: offset };
        }
        const nextX = window.innerWidth - (fabSize + offset);
        const nextY = window.innerHeight - (fabSize + offset);
        return {
            x: Math.max(0, nextX),
            y: Math.max(0, nextY),
        };
    };

    const [position, setPosition] = useState(getDefaultPosition);

    useEffect(() => {
        const handleMove = (event) => {
            if (!isDragging.current) return;
            dragged.current = true;

            const nextX = event.clientX - dragOffset.current.x;
            const nextY = event.clientY - dragOffset.current.y;
            const maxX = window.innerWidth - fabSize;
            const maxY = window.innerHeight - fabSize;

            setPosition({
                x: Math.max(0, Math.min(nextX, maxX)),
                y: Math.max(0, Math.min(nextY, maxY)),
            });
        };

        const handleUp = () => {
            isDragging.current = false;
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
            const maxX = window.innerWidth - fabSize;
            const maxY = window.innerHeight - fabSize;
            setPosition((prev) => ({
                x: Math.max(0, Math.min(prev.x, maxX)),
                y: Math.max(0, Math.min(prev.y, maxY)),
            }));
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [fabSize]);

    const handleMouseDown = (event) => {
        const rect = fabRef.current?.getBoundingClientRect();
        if (!rect) return;
        dragged.current = false;
        isDragging.current = true;
        dragOffset.current = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
        event.preventDefault();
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
                    left: position.x,
                    top: position.y,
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
