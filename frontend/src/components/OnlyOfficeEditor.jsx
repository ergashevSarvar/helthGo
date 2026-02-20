import React, { useEffect, useMemo, useRef } from 'react';
import { Box } from '@mui/material';

const docsApiLoaders = {};

const getDocsApiScriptUrl = (documentServerUrl) => {
    const base = String(documentServerUrl || '').replace(/\/+$/, '');
    return `${base}/web-apps/apps/api/documents/api.js`;
};

const loadDocsApi = (documentServerUrl) => {
    const src = getDocsApiScriptUrl(documentServerUrl);
    if (!docsApiLoaders[src]) {
        docsApiLoaders[src] = new Promise((resolve, reject) => {
            if (typeof window !== 'undefined' && window.DocsAPI?.DocEditor) {
                resolve();
                return;
            }

            const existing = document.querySelector(`script[data-onlyoffice-src="${src}"]`);
            if (existing) {
                existing.addEventListener('load', () => resolve(), { once: true });
                existing.addEventListener('error', () => reject(new Error('ONLYOFFICE script load failed')), { once: true });
                return;
            }

            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.dataset.onlyofficeSrc = src;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`ONLYOFFICE Docs API yuklanmadi: ${src}`));
            document.body.appendChild(script);
        });
    }
    return docsApiLoaders[src];
};

export default function OnlyOfficeEditor({
    documentServerUrl,
    documentUrl,
    callbackUrl,
    documentKey,
    documentTitle,
    fileType = 'docx',
    readOnly = false,
    language = 'ru',
    onError,
    onReady,
    onDocumentStateChange,
}) {
    const containerRef = useRef(null);
    const editorRef = useRef(null);
    const editorId = useMemo(
        () => `onlyoffice-editor-${Math.random().toString(36).slice(2, 11)}`,
        []
    );

    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            if (!documentServerUrl || !documentUrl || !documentKey || !callbackUrl) return;

            try {
                await loadDocsApi(documentServerUrl);
                if (cancelled || !window.DocsAPI?.DocEditor) return;

                if (editorRef.current?.destroyEditor) {
                    editorRef.current.destroyEditor();
                    editorRef.current = null;
                }

                editorRef.current = new window.DocsAPI.DocEditor(editorId, {
                    width: '100%',
                    height: '100%',
                    documentType: 'word',
                    type: 'desktop',
                    document: {
                        title: documentTitle || 'document.docx',
                        url: documentUrl,
                        fileType,
                        key: documentKey,
                    },
                    editorConfig: {
                        callbackUrl,
                        mode: readOnly ? 'view' : 'edit',
                        lang: (language || 'ru').startsWith('ru') ? 'ru' : 'en',
                        customization: {
                            autosave: true,
                            forcesave: true,
                            compactHeader: false,
                            compactToolbar: false,
                        },
                    },
                    events: {
                        onDocumentReady: () => {
                            onReady?.();
                        },
                        onDocumentStateChange: (event) => {
                            onDocumentStateChange?.(Boolean(event?.data));
                        },
                        onError: (event) => {
                            onError?.(event?.data || event);
                        },
                    },
                });
            } catch (error) {
                onError?.(error);
            }
        };

        init();

        return () => {
            cancelled = true;
            if (editorRef.current?.destroyEditor) {
                editorRef.current.destroyEditor();
                editorRef.current = null;
            }
        };
    }, [
        callbackUrl,
        documentKey,
        documentServerUrl,
        documentTitle,
        documentUrl,
        editorId,
        fileType,
        language,
        onDocumentStateChange,
        onError,
        onReady,
        readOnly,
    ]);

    return (
        <Box
            ref={containerRef}
            id={editorId}
            sx={{
                width: '100%',
                height: '100%',
                minHeight: 520,
                borderRadius: 1.5,
                overflow: 'hidden',
                bgcolor: '#fff',
            }}
        />
    );
}
