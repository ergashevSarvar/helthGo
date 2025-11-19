// src/telegram/hooks/useSwipeNavigation.js
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const DEFAULT_OPTIONS = {
    threshold: 75,
    maxTime: 600,
    verticalLimit: 60,
};

const getHistoryIndex = () => {
    if (typeof window === 'undefined') return null;
    const state = window.history?.state;
    return typeof state?.idx === 'number' ? state.idx : null;
};

const canGoBack = () => {
    const idx = getHistoryIndex();
    return typeof idx === 'number' ? idx > 0 : window.history.length > 1;
};

const canGoForward = () => {
    const idx = getHistoryIndex();
    if (typeof idx !== 'number') {
        return false;
    }
    return idx < window.history.length - 1;
};

export default function useSwipeNavigation(options = {}) {
    const navigate = useNavigate();
    const location = useLocation();
    const { threshold, maxTime, verticalLimit } = { ...DEFAULT_OPTIONS, ...options };

    useEffect(() => {
        let touchStartX = 0;
        let touchStartY = 0;
        let startTime = 0;
        let touching = false;

        const onTouchStart = (event) => {
            if (event.touches.length !== 1) return;
            const touch = event.touches[0];
            touching = true;
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            startTime = Date.now();
        };

        const onTouchEnd = (event) => {
            if (!touching) return;
            touching = false;
            const touch = event.changedTouches[0];
            const deltaX = touch.clientX - touchStartX;
            const deltaY = Math.abs(touch.clientY - touchStartY);
            const elapsed = Date.now() - startTime;

            if (elapsed > maxTime || deltaY > verticalLimit || Math.abs(deltaX) < threshold) {
                return;
            }

            if (deltaX > 0 && canGoBack()) {
                navigate(-1);
            } else if (deltaX < 0 && canGoForward()) {
                navigate(1);
            }
        };

        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchend', onTouchEnd);

        return () => {
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchend', onTouchEnd);
        };
    }, [navigate, location.key, threshold, maxTime, verticalLimit]);
}

