/* eslint-disable no-unused-vars */
import React from 'react';
import { motion } from 'motion/react';
import { Eye, ShoppingCart, CheckSquare, Square, Edit3, Trash2, Copy } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  status: string;
  image?: string;
  sku?: string;
  category?: string;
  views?: number;
  sales?: number;
  is_promo?: boolean;
  discount_price?: number;
  sale_start?: string;
  sale_end?: string;
}

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onDuplicate: (product: Product, e: React.MouseEvent) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
}) => {
  const isStockLow = product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  // Calculate promotional states
  const hasActivePromo = product.is_promo && product.discount_price && product.discount_price < product.price;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onClick={() => onEdit(product)}
      className={`group relative flex flex-col h-full bg-white dark:bg-[#1a1a1a] rounded-none border border-slate-100 dark:border-neutral-800/80 hover:border-primary/35 dark:hover:border-primary/35 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-xl cursor-pointer ${
        isSelected ? 'ring-2 ring-primary/45 border-primary/50 bg-primary/[0.01]' : ''
      }`}
    >
      {/* Top action overlay bar (visible on hover) */}
      <div className="absolute top-3 left-3 right-3 z-20 flex justify-between items-start pointer-events-none">
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(product.id, e);
          }}
          className={`pointer-events-auto p-2 rounded-xl backdrop-blur-md shadow-md border transition-all ${
            isSelected
              ? 'bg-primary border-primary text-white'
              : 'bg-white/90 dark:bg-neutral-900/90 border-slate-100 dark:border-neutral-800 text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isSelected ? <CheckSquare size={16} strokeWidth={2.5} /> : <Square size={16} />}
        </motion.button>

        <div className="flex gap-1.5 pointer-events-auto">
          {hasActivePromo && (
            <span className="px-2.5 py-1 bg-rose-500 text-white rounded-lg text-[9px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
              PROMO
            </span>
          )}
          <span
            className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase shadow-sm ${
              product.status === 'active'
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-500 text-white'
            }`}
          >
            {product.status === 'active' ? 'ACTIF' : 'BROUILLON'}
          </span>
        </div>
      </div>

      {/* Image container with elegant visual scale */}
      <div className="relative aspect-square/1 flex shrink-0 items-center justify-center p-6 bg-slate-50 dark:bg-neutral-900/40 rounded-t-none overflow-hidden isolate">
        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent dark:from-black/10 pointer-events-none" />
        <motion.img
          src={product.image || 'https://via.placeholder.com/300?text=Produit'}
          alt={product.name}
          className="max-h-full max-w-full object-contain pointer-events-none mix-blend-multiply dark:mix-blend-normal transform transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Hover action bar overlays */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(product);
            }}
            className="p-3 bg-white dark:bg-neutral-800 text-slate-950 dark:text-white rounded-2xl shadow-xl hover:bg-primary hover:text-white transition-colors duration-200"
            title="Détails / Modifier"
          >
            <Edit3 size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(product, e);
            }}
            className="p-3 bg-white dark:bg-neutral-800 text-slate-950 dark:text-white rounded-2xl shadow-xl hover:bg-sky-500 hover:text-white transition-colors duration-200"
            title="Dupliquer"
          >
            <Copy size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(product.id, e);
            }}
            className="p-3 bg-white dark:bg-neutral-800 text-rose-600 rounded-2xl shadow-xl hover:bg-rose-500 hover:text-white transition-colors duration-200"
            title="Supprimer"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>

      {/* Details Area */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Category */}
          <span className="text-[9px] font-black tracking-widest text-[#0ea5e9] dark:text-[#38bdf8] uppercase bg-[#0ea5e9]/10 rounded px-2 py-0.5 inline-block">
            {product.category || 'Sans catégorie'}
          </span>

          {/* Product name with multi-line clamping and full-text hover tooltip */}
          <h3
            className="font-black text-[13px] text-slate-900 dark:text-neutral-150 uppercase tracking-tight line-clamp-2 leading-tight min-h-[2.5rem]"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* SKU */}
          {product.sku && (
            <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono tracking-wider font-bold">
              SKU: {product.sku}
            </p>
          )}
        </div>

        {/* Pricing structure */}
        <div className="mt-4 pt-3 border-t border-slate-50 dark:border-neutral-800/60 flex flex-col justify-end">
          <div className="flex items-baseline gap-2">
            {hasActivePromo ? (
              <>
                <span className="text-xl font-extrabold text-rose-500 tracking-tight">
                  {(product.discount_price ?? 0).toLocaleString()} F
                </span>
                <span className="text-xs text-red-500 line-through font-bold">
                  {product.price.toLocaleString()} F
                </span>
              </>
            ) : (
              <span className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {product.price.toLocaleString()} F
              </span>
            )}
          </div>

          {/* Stock bar status indicator */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-slate-450 dark:text-neutral-450">
              <span>Stock</span>
              <span className={isStockLow ? 'text-rose-500 font-black animate-pulse' : 'text-slate-800 dark:text-neutral-200'}>
                {isOutOfStock ? 'Rupture' : `${product.stock} pcs`}
              </span>
            </div>
            
            {/* Elegant visual indicator bar */}
            <div className="w-full h-1.5 bg-slate-100 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isOutOfStock
                    ? 'w-0'
                    : isStockLow
                    ? 'bg-rose-500 w-[20%]'
                    : product.stock > 30
                    ? 'bg-emerald-500 w-full'
                    : 'bg-primary w-[65%]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Bottom performance attributes */}
        <div className="mt-4 pt-3 border-t border-slate-100/50 dark:border-neutral-800/40 flex items-center justify-between text-slate-400 dark:text-neutral-500 font-bold text-[10px] uppercase">
          <div className="flex items-center gap-1">
            <Eye size={12} className="text-slate-400/80" />
            <span>{product.views || 0} vues</span>
          </div>
          <div className="flex items-center gap-1">
            <ShoppingCart size={12} className="text-slate-400/80" />
            <span>{product.sales || 0} ventes</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
