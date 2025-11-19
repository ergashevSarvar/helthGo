// src/telegram/components/TelegramCloseButton.jsx
import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { closeTelegramWebApp, showTelegramConfirm } from '../../utils/telegram';

const defaultLabel = "Ilovani yopishni xohlaysizmi?";

const fallbackClose = () => {
    if (window.history.length > 1) {
        window.history.back();
        return true;
    }
    if (typeof window.close === 'function') {
        window.close();
        return true;
    }
    return false;
};

export default function TelegramCloseButton({
    label = defaultLabel,
    tooltip = "Yopish",
    size = 'medium',
    sx = {},
}) {
    const handleClose = () => {
        showTelegramConfirm(label, (confirmed) => {
            if (!confirmed) return;
            const closed = closeTelegramWebApp();
            if (!closed) {
                fallbackClose();
            }
        });
    };

    return (
        <Tooltip title={tooltip}>
            <IconButton
                size={size}
                onClick={handleClose}
                sx={{
                    borderRadius: 2,
                    backgroundColor: '#f3f4f6',
                    color: '#111827',
                    boxShadow: '0 6px 10px rgba(0,0,0,0.08)',
                    '&:hover': {
                        backgroundColor: '#e5e7eb',
                    },
                    ...sx,
                }}
            >
                <CloseRoundedIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    );
}

