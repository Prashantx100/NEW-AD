import { THEME_CONFIG } from './themeConstants';

export const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
};

export const alertMessage = (message, type = 'info') => {
    const currentTheme = localStorage.getItem('ams-theme') || 'light';
    const config = THEME_CONFIG[currentTheme];
    const color = type === 'success' ? config.SUCCESS_COLOR : (type === 'info' ? config.PRIMARY_COLOR : config.DANGER_COLOR);

    const container = document.createElement('div');
    container.innerHTML = message;
    container.style.cssText = `
        position: fixed; top: 1rem; right: 1rem; padding: 1rem; 
        background-color: ${color}; color: white; border-radius: 0.5rem; 
        box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 10000;
        opacity: 0; transition: transform 0.3s, opacity 0.3s;
        transform: translateX(100%); font-family: Inter, sans-serif;
    `;
    document.body.appendChild(container);

    requestAnimationFrame(() => {
        container.style.transform = 'translateX(0)';
        container.style.opacity = '1';
    });

    setTimeout(() => {
        container.style.transform = 'translateX(100%)';
        container.style.opacity = '0';
        setTimeout(() => {
            if (document.body.contains(container)) {
                document.body.removeChild(container);
            }
        }, 500);
    }, 5000);
};

export const getMaxDate = (months) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
};
