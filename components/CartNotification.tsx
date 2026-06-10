import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, X, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';

export const CartNotification: React.FC = () => {
    const [item, setItem] = useState<any>(null);
    const [visible, setVisible] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [rect, setRect] = useState<DOMRect | null>(null);
    const [isMobile, setIsMobile] = useState(false);
    const [isInBottomNav, setIsInBottomNav] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        
        const handleCartUpdated = (e: any) => {
            const detail = e.detail;
            
            try {
                const cart = JSON.parse(localStorage.getItem('maliba_cart') || '[]');
                const safeCart = Array.isArray(cart) ? cart : [];
                setCartCount(safeCart.reduce((acc: number, curr: any) => acc + (curr.qty || 1), 0));
            } catch (err) {}

            if (detail) {
                setItem(detail);
                
                // Get header cart icon rect
        // Try to find the cart icon for positioning
        let icon = document.getElementById('header-cart-icon');
        // If not found or hidden, try mobile bottom icon
        if (!icon || icon.offsetParent === null) {
            icon = document.getElementById('mobile-cart-icon');
        }

        if (icon) {
            const iconRect = icon.getBoundingClientRect();
            setRect(iconRect);
            
            // Check if icon is in the bottom half of the screen (bottom nav)
            setIsInBottomNav(iconRect.top > window.innerHeight / 2);
        } else {
            setRect(null);
        }

                setVisible(true);
                
                if (timeout) clearTimeout(timeout);
                // Rester visible un peu plus longtemps pour le hover, mais cache auto
                timeout = setTimeout(() => {
                    setVisible(false);
                }, 5000);
            }
        };

        try {
            const cart = JSON.parse(localStorage.getItem('maliba_cart') || '[]');
            const safeCart = Array.isArray(cart) ? cart : [];
            setCartCount(safeCart.reduce((acc: number, curr: any) => acc + (curr.qty || 1), 0));
        } catch (err) {}

        window.addEventListener('cart_item_added', handleCartUpdated);
        
        // Escape to close
        const handleKeys = (e: KeyboardEvent) => { if (e.key === 'Escape') setVisible(false); };
        window.addEventListener('keydown', handleKeys);
        
        return () => {
            window.removeEventListener('cart_item_added', handleCartUpdated);
            window.removeEventListener('keydown', handleKeys);
            if (timeout) clearTimeout(timeout);
        };
    }, []);

    if (!document.body) return null;

    let popupStyle: any = { top: '80px', right: '24px' };
    let arrowStyle: any = { right: '24px' };
    
    if (rect) {
        const cartCenter = (rect.left + rect.right) / 2;
        const popupWidth = isMobile ? Math.min(340, window.innerWidth - 24) : 360;
        
        // Calculate right position to center popup under cart icon, with bounds
        let pRight = window.innerWidth - cartCenter - (popupWidth / 2);
        
        // Ensure popup doesn't go off screen
        const margin = 12;
        pRight = Math.max(margin, Math.min(pRight, window.innerWidth - popupWidth - margin));
        
        // Position arrow precisely under cart icon center relative to popup right
        const arrowCenterShift = window.innerWidth - pRight - cartCenter;
        const aRight = Math.max(12, Math.min(popupWidth - 28, arrowCenterShift - 8));
        
        popupStyle = { 
            top: isInBottomNav ? 'auto' : `${rect.bottom + 4}px`, 
            bottom: isInBottomNav ? `${window.innerHeight - rect.top + 8}px` : 'auto',
            right: `${pRight}px`, 
            width: `${popupWidth}px`,
            maxWidth: `calc(100vw - 24px)`
        };
        arrowStyle = { 
            right: `${aRight}px`,
            [isInBottomNav ? 'bottom' : 'top']: '-8px',
            [isInBottomNav ? 'top' : 'bottom']: 'auto',
            transform: isInBottomNav ? 'rotate(225deg)' : 'rotate(45deg)'
        };
    } else if (isMobile) {
        popupStyle = { bottom: '0', left: '0', right: '0' };
    }

    const content = (
        <AnimatePresence>
            {visible && item && (
                <>
                    {/* Backdrop for closing */}
                    <div 
                        className="fixed inset-0 z-[99998] bg-transparent"
                        onClick={() => setVisible(false)}
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className={`fixed z-[99999] pointer-events-auto flex flex-col ${rect ? '' : isMobile ? 'w-full p-2 pb-6' : 'w-[360px]'}`}
                        style={popupStyle}
                        onMouseEnter={() => {}}
                    >
                        <div className={`relative w-full bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-2xl border border-gray-200/80 dark:border-white/10 ${isMobile && !rect ? 'rounded-3xl' : 'rounded-2xl'} shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] p-4`}>
                            
                            {/* Arrow for Desktop/Mobile when rect exists */}
                            {rect && (
                                <div className="absolute w-4 h-4 bg-white dark:bg-[#0a0a0a] border-t border-l border-gray-200/80 dark:border-white/10 z-[-1]" style={arrowStyle} />
                            )}

                            {/* Header */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 text-green-600 dark:text-green-500">
                                    <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
                                        <ShoppingCart size={11} className="text-green-600 dark:text-green-400" />
                                    </div>
                                    <span className="text-sm font-bold tracking-tight">Ajouté au panier</span>
                                </div>
                                <button 
                                    onClick={() => setVisible(false)}
                                    className="w-7 h-7 rounded-full bg-gray-50 dark:bg-white/5 flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Product Info */}
                            <div className="flex gap-4 mb-4">
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 dark:bg-white/5 shrink-0 border border-gray-100 dark:border-white/5">
                                    <img 
                                        src={item.image || item.image_url} 
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex flex-col flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">
                                        {item.name}
                                    </h4>
                                    <div className="flex flex-col mt-auto">
                                        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                                            Quantité: {item.qty || 1}
                                        </span>
                                        <span className="text-primary font-black text-sm">
                                            {item.price?.toLocaleString('fr-FR') || 0} <span className="text-[10px]">FCFA</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => { setVisible(false); navigate('/cart'); }}
                                    className="flex-1 py-3 rounded-xl border-2 border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20 text-gray-900 dark:text-white font-bold text-xs uppercase tracking-wide transition-all text-center bg-transparent"
                                >
                                    Voir panier ({cartCount})
                                </button>
                                <button 
                                    onClick={() => { setVisible(false); navigate('/checkout'); }}
                                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#ff9700] to-[#f57b00] text-white font-black text-xs uppercase tracking-wide transition-all shadow-[0_8px_20px_-8px_rgba(255,151,0,0.5)] text-center flex items-center justify-center gap-1 group"
                                >
                                    Commander 
                                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );

    return createPortal(content, document.body);
};
