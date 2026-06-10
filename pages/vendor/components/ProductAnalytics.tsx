import React from 'react';
import { motion } from 'motion/react';
import { Package, TrendingUp, AlertOctagon, RefreshCw, BarChart2, Coins } from 'lucide-react';

interface ProductAnalyticsProps {
  totalArticles: number;
  estimatedStockValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  activeFilterStock: string;
  onFilterLowStock: () => void;
  onFilterOutOfStock: () => void;
  onFilterAllStock: () => void;
  onRefresh: () => void;
  loading: boolean;
}

export const ProductAnalytics: React.FC<ProductAnalyticsProps> = ({
  totalArticles,
  estimatedStockValue,
  lowStockCount,
  outOfStockCount,
  activeFilterStock,
  onFilterLowStock,
  onFilterOutOfStock,
  onFilterAllStock,
  onRefresh,
  loading,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Total References Widget */}
      <motion.div
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className={`relative overflow-hidden rounded-3xl border p-6 transition-all duration-300 flex flex-col justify-between h-44 group cursor-pointer shadow-sm ${
          activeFilterStock === 'all'
            ? 'bg-gradient-to-br from-primary/10 to-primary/5 border-primary shadow-lg shadow-primary/5'
            : 'bg-white dark:bg-[#141414] border-slate-200/50 dark:border-neutral-800/60 hover:border-primary/30 hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-black/20'
        }`}
        onClick={onFilterAllStock}
      >
        <div className="absolute -bottom-2 -right-2 p-1 opacity-5 dark:opacity-[0.03] group-hover:opacity-10 dark:group-hover:opacity-[0.06] text-primary transition-all duration-500 scale-90 group-hover:scale-110 pointer-events-none">
          <Package size={140} />
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/8 transition-all duration-500"></div>

        <div className="flex justify-between items-start z-10">
          <div className="p-3 bg-primary/10 dark:bg-primary/20 text-primary rounded-2xl group-hover:scale-110 transition-transform duration-300">
            <Package size={22} className="stroke-[2.2]" />
          </div>
          <span className="text-[10px] bg-emerald-550/10 text-emerald-600 dark:text-emerald-450 font-black px-3 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1.5 transition-all group-hover:shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <TrendingUp size={12} /> +12% ce mois
          </span>
        </div>
        <div className="z-10">
          <p className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest leading-none mb-1.5">
            Total Références
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
              {totalArticles}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 dark:text-neutral-500 uppercase tracking-wider">produits</span>
          </div>
        </div>
      </motion.div>

      {/* Stock Value Widget */}
      <motion.div
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="relative overflow-hidden bg-white dark:bg-[#141414] rounded-3xl border border-slate-200/50 dark:border-neutral-800/60 hover:border-sky-500/30 hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-black/20 p-6 shadow-sm flex flex-col justify-between h-44 group"
      >
        <div className="absolute -bottom-2 -right-2 p-1 opacity-5 dark:opacity-[0.03] group-hover:opacity-10 dark:group-hover:opacity-[0.06] text-sky-500 transition-all duration-500 scale-90 group-hover:scale-110 pointer-events-none">
          <Coins size={140} />
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-sky-500/8 transition-all duration-500"></div>

        <div className="flex justify-between items-start z-10">
          <div className="p-3 bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 rounded-2xl group-hover:scale-110 transition-transform duration-300">
            <Coins size={22} className="stroke-[2.2]" />
          </div>
          <motion.button
            whileTap={{ rotate: 180 }}
            onClick={(e) => {
              e.stopPropagation();
              onRefresh();
            }}
            className="p-2.5 hover:bg-slate-50 dark:hover:bg-neutral-800 rounded-xl transition-all duration-200 hover:shadow-sm"
            title="Rafraîchir"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-primary' : 'text-slate-400 dark:text-neutral-500'} />
          </motion.button>
        </div>
        <div className="z-10">
          <p className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest leading-none mb-1.5">
            Valeur Marchande Estimée
          </p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-3xl font-black text-sky-600 dark:text-sky-400 uppercase italic tracking-tighter leading-none truncate max-w-full" title={`${estimatedStockValue.toLocaleString()} FCFA`}>
              {estimatedStockValue.toLocaleString()}
            </h3>
            <span className="text-xs font-black text-sky-500/80 dark:text-sky-400/80 ml-1">FCFA</span>
          </div>
        </div>
      </motion.div>

      {/* Out of Stock Widget */}
      <motion.div
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        onClick={onFilterOutOfStock}
        className={`relative overflow-hidden rounded-3xl border p-6 shadow-sm flex flex-col justify-between h-44 group cursor-pointer transition-all ${
          activeFilterStock === 'out'
            ? 'bg-rose-500/10 border-rose-500 shadow-lg shadow-rose-500/5'
            : 'bg-white dark:bg-[#141414] border-slate-200/50 dark:border-neutral-800/60 hover:border-rose-500/30 hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-black/20'
        }`}
      >
        <div className="absolute -bottom-2 -right-2 p-1 opacity-5 dark:opacity-[0.03] group-hover:opacity-10 dark:group-hover:opacity-[0.06] text-rose-500 transition-all duration-500 scale-90 group-hover:scale-110 pointer-events-none">
          <AlertOctagon size={140} />
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-rose-500/8 transition-all duration-500"></div>

        <div className="flex justify-between items-start z-10">
          <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform duration-300 ${outOfStockCount > 0 ? 'bg-rose-500/15 text-rose-600 dark:text-rose-450' : 'bg-slate-100 dark:bg-neutral-800 text-slate-400 dark:text-neutral-500'}`}>
            <AlertOctagon size={22} className="stroke-[2.2]" />
          </div>
          {outOfStockCount > 0 ? (
            <span className="text-[8px] bg-rose-500 text-white font-black px-2.5 py-1.5 rounded-xl uppercase tracking-widest animate-pulse shadow-md shadow-rose-500/20">
              RUPTURE SÉVÈRE
            </span>
          ) : (
            <span className="text-[9px] bg-slate-100 dark:bg-neutral-800 text-slate-400 dark:text-neutral-500 font-extrabold px-3 py-1.5 rounded-xl uppercase tracking-wider">
              En ordre
            </span>
          )}
        </div>
        <div className="z-10">
          <p className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest leading-none mb-1.5">
            Produits en Rupture
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-4xl font-black tracking-tighter leading-none ${outOfStockCount > 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>
              {outOfStockCount}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 dark:text-neutral-500 uppercase tracking-wider">à réappro.</span>
          </div>
        </div>
      </motion.div>

      {/* Low Stock Alert Widget */}
      <motion.div
        whileHover={{ y: -6, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        onClick={onFilterLowStock}
        className={`relative overflow-hidden rounded-3xl border p-6 shadow-sm flex flex-col justify-between h-44 group cursor-pointer transition-all ${
          activeFilterStock === 'low'
            ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/5'
            : 'bg-white dark:bg-[#141414] border-slate-200/50 dark:border-neutral-800/60 hover:border-amber-500/30 hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-black/20'
        }`}
      >
        <div className="absolute -bottom-2 -right-2 p-1 opacity-5 dark:opacity-[0.03] group-hover:opacity-10 dark:group-hover:opacity-[0.06] text-amber-500 transition-all duration-500 scale-90 group-hover:scale-110 pointer-events-none">
          <BarChart2 size={140} />
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/8 transition-all duration-500"></div>

        <div className="flex justify-between items-start z-10">
          <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform duration-300 ${lowStockCount > 0 ? 'bg-amber-500/15 text-amber-500 dark:text-amber-400' : 'bg-slate-100 dark:bg-neutral-800 text-slate-400 dark:text-neutral-500'}`}>
            <BarChart2 size={22} className="stroke-[2.2]" />
          </div>
          {lowStockCount > 0 ? (
            <span className="text-[8px] bg-amber-500 text-slate-900 font-black px-2.5 py-1.5 rounded-xl uppercase tracking-widest shadow-md shadow-amber-500/10 animate-pulse">
              Attention ({lowStockCount})
            </span>
          ) : (
            <span className="text-[9px] bg-slate-100 dark:bg-neutral-800 text-slate-400 dark:text-neutral-500 font-extrabold px-3 py-1.5 rounded-xl uppercase tracking-wider">
              Optimal
            </span>
          )}
        </div>
        <div className="z-10">
          <p className="text-[10px] font-black text-slate-400 dark:text-neutral-500 uppercase tracking-widest leading-none mb-1.5">
            Alerte Stock Faible
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-4xl font-black tracking-tighter leading-none ${lowStockCount > 0 ? 'text-amber-500' : 'text-slate-900 dark:text-white'}`}>
              {lowStockCount}
            </h3>
            <span className="text-[10px] font-bold text-slate-400 dark:text-neutral-500 uppercase tracking-wider">stock &lt; 5 u.</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
