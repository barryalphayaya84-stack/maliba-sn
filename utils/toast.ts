
/**
 * Simple toast notification utility to replace the scattered showToast definitions.
 */
export const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    try {
        const el = document.createElement('div');
        const bgColor = type === 'error' ? '#ef4444' : type === 'info' ? '#3b82f6' : '#22c55e';
        
        el.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 1.5rem;
            z-index: 10000;
            padding: 0.75rem 1.25rem;
            border-radius: 1rem;
            background: ${bgColor};
            color: white;
            font-size: 0.8125rem;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2);
            animation: toast-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            pointer-events: none;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes toast-in {
                from { opacity: 0; transform: translateY(-20px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes toast-out {
                from { opacity: 1; transform: translateY(0) scale(1); }
                to { opacity: 0; transform: translateY(-10px) scale(0.95); }
            }
        `;
        document.head.appendChild(style);
        
        el.textContent = msg;
        document.body.appendChild(el);
        
        setTimeout(() => {
            el.style.animation = 'toast-out 0.3s forwards';
            setTimeout(() => el.remove(), 300);
        }, 4000);
    } catch (err) {
        console.error('Toast error:', err);
    }
};
