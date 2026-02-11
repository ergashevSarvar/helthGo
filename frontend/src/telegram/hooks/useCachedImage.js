import { useEffect, useState } from "react";

const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("Invalid image data"));
    };
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });

export default function useCachedImage(src, storageKey) {
  const [cachedSrc, setCachedSrc] = useState(() => {
    if (typeof window === "undefined") return src;
    try {
      return localStorage.getItem(storageKey) || src;
    } catch (e) {
      return src;
    }
  });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (typeof window === "undefined") return;

      try {
        const existing = localStorage.getItem(storageKey);
        if (existing) {
          if (!cancelled) setCachedSrc(existing);
          return;
        }
      } catch (e) {
        // ignore storage read issues
      }

      try {
        const res = await fetch(src, { cache: "force-cache" });
        if (!res.ok) return;

        const blob = await res.blob();
        const dataUrl = await toDataUrl(blob);
        if (!dataUrl || cancelled) return;

        try {
          localStorage.setItem(storageKey, dataUrl);
        } catch (e) {
          // ignore storage write issues
        }
        if (!cancelled) setCachedSrc(dataUrl);
      } catch (e) {
        // fallback stays src
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [src, storageKey]);

  return cachedSrc || src;
}

