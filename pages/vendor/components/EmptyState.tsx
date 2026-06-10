import React from 'react';
import { PackageX, ShoppingCart, DollarSign, LayoutDashboard, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface EmptyStateProps {
  type: 'products' | 'orders' | 'sales' | 'general';
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type, title, description, actionLabel, onAction }) => {
  const navigate = useNavigate();

  const configs = {
    products: {
      icon: <PackageX size={48} className="text-primary/50" />,
      defaultTitle: 'Aucun produit publié',
      defaultDesc: 'Votre boutique est vide. Commencez à ajouter des produits pour attirer vos premiers clients.',
      defaultLabel: 'Ajouter un produit'
    },
    orders: {
      icon: <ShoppingCart size={48} className="text-secondary/50" />,
      defaultTitle: 'Aucune commande réçue',
      defaultDesc: 'Les commandes apparaîtront ici dès que les clients commenceront à acheter vos produits.',
      defaultLabel: 'Promouvoir ma boutique'
    },
    sales: {
      icon: <DollarSign size={48} className="text-emerald-500/50" />,
      defaultTitle: 'Aucune vente réalisée',
      defaultDesc: 'Aucune donnée financière n\'est disponible pour cette période.',
      defaultLabel: 'Voir mes statistiques'
    },
    general: {
      icon: <LayoutDashboard size={48} className="text-slate-400" />,
      defaultTitle: 'Aucune donnée',
      defaultDesc: 'Il n\'y a aucune information à afficher pour le moment.',
      defaultLabel: 'Retourner à l\'accueil'
    }
  };

  const config = configs[type] || configs.general;

  return (
    <div className="flex flex-col items-center justify-center p-12 lg:p-20 text-center animate-fade-in bg-white dark:bg-dark-lighter dark:border-white/5 border border-slate-100 rounded-[3rem] shadow-sm">
      <div className="w-24 h-24 mb-6 rounded-full bg-slate-50 dark:bg-black/20 flex flex-col items-center justify-center border-4 border-white dark:border-dark-lighter shadow-md">
        {config.icon}
      </div>
      <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white mb-2">
        {title || config.defaultTitle}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-8 leading-relaxed">
        {description || config.defaultDesc}
      </p>
      
      {onAction && (
        <button 
          onClick={onAction}
          className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl overflow-hidden font-black uppercase tracking-widest text-[10px] transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl"
        >
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 dark:via-black/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
          <Plus size={14} className="relative z-10" />
          <span className="relative z-10">{actionLabel || config.defaultLabel}</span>
        </button>
      )}
    </div>
  );
};
