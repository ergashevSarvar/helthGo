/**
 * Utility function to set favicon dynamically
 * @param {string} faviconPath - Path to favicon (default: '/logo_main.png')
 */
export const setFavicon = (faviconPath = '/logo_main.png') => {
    // Remove existing favicon links
    const existingLinks = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
    existingLinks.forEach(link => link.remove());

    // Create new favicon link
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.href = faviconPath;
    document.head.appendChild(link);

    // Also update apple-touch-icon
    const existingAppleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (existingAppleIcon) {
        existingAppleIcon.href = faviconPath;
    } else {
        const appleLink = document.createElement('link');
        appleLink.rel = 'apple-touch-icon';
        appleLink.href = faviconPath;
        document.head.appendChild(appleLink);
    }
};

