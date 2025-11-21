// med/frontend/src/telegram/components/TelegramLayout.jsx

import React from "react";

export default function TelegramLayout({ children }) {
    return (
        <div
            style={{
                minHeight: "100vh",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",

                // iPhone SAFE AREAS
                paddingTop: "env(safe-area-inset-top)",
                paddingBottom: "env(safe-area-inset-bottom)",
                paddingLeft: "env(safe-area-inset-left)",
                paddingRight: "env(safe-area-inset-right)",

                // Telegram WebApp Theme Colors
                background: "var(--tg-bg, #ffffff)",
                color: "var(--tg-text, #000000)",

                fontFamily: "'Inter', sans-serif",
            }}
        >
            {children}
        </div>
    );
}
