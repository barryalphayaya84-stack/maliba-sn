
import React from 'react';
import { ShoppingBag, Truck, AlertTriangle, ArrowRight, Package, MapPin, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NotificationDetailProps {
  type: string;
  data: unknown;
  role: 'client' | 'vendor';
}

export const NotificationDetail: React.FC<NotificationDetailProps> = ({ type, data, role }) => {
  if (!data || Object.keys(data).length === 0) return null;

  if (type === 'order') {
    return (
      <div className="mt-4 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Référence</p>
            <p className="text-sm font-black text-gray-900 dark:text-white">#{data.order_ref || 'N/A'}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</p>
            <p className="text-sm font-black text-primary">{data.amount || '0 FCFA'}</p>
          </div>
        </div>

        {data.client_name && (
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Client</p>
            <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{data.client_name}</p>
          </div>
        )}

        {data.shipping_address && (
          <div className="flex items-start gap-2">
            <MapPin size={14} className="text-gray-400 mt-0.5" />
            <p className="text-xs font-medium text-gray-500 line-clamp-1">{data.shipping_address}</p>
          </div>
        )}

        {data.items && Array.isArray(data.items) && (
          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
             <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Package size={12}/> Articles ({data.items.length})</p>
             <div className="flex -space-x-2 overflow-hidden">
                {data.items.slice(0, 5).map((item: unknown, i: number) => (
                  <img key={i} src={item.image} className="inline-block h-8 w-8 rounded-lg ring-2 ring-white dark:ring-dark-lighter object-cover bg-white" alt={item.name} title={item.name} />
                ))}
                {data.items.length > 5 && (
                  <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gray-100 dark:bg-gray-800 text-[10px] font-bold text-gray-500 ring-2 ring-white dark:ring-dark-lighter">
                    +{data.items.length - 5}
                  </div>
                )}
             </div>
          </div>
        )}

        <Link 
          to={role === 'vendor' ? `/dashboard/vendor/orders?id=${data.order_id}` : `/dashboard/client/orders?id=${data.order_id}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-white dark:bg-dark-lighter border border-gray-100 dark:border-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition"
        >
          {role === 'vendor' ? 'Gérer la commande' : 'Suivre ma commande'} <ArrowRight size={14}/>
        </Link>
      </div>
    );
  }

  if (type === 'shipping') {
    return (
      <div className="mt-4 p-4 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/30 space-y-3">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl"><Truck size={20}/></div>
            <div>
               <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Statut Expédition</p>
               <p className="text-xs font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-tight">{data.status || 'N/A'}</p>
            </div>
         </div>
         
         {data.tracking_number && (
           <div className="flex items-center justify-between p-2 bg-white dark:bg-white/5 rounded-lg border border-indigo-50 dark:border-indigo-900/20">
              <span className="text-[10px] font-bold text-gray-400">N° Suivi:</span>
              <span className="text-[10px] font-black font-mono text-indigo-600">{data.tracking_number}</span>
           </div>
         )}

         <Link 
          to={`/dashboard/client/orders?id=${data.order_id}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 dark:shadow-none"
        >
          Voir le suivi en temps réel <ArrowRight size={14}/>
        </Link>
      </div>
    );
  }

  if (type === 'stock_alert') {
    return (
      <div className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/10 rounded-2xl border border-orange-100 dark:border-orange-900/30">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-orange-100 text-orange-600 rounded-xl"><AlertTriangle size={20}/></div>
          <p className="text-xs font-black text-orange-800 dark:text-orange-200">Recharge de stock nécessaire</p>
        </div>
        <Link 
          to={`/dashboard/vendor/products?id=${data.product_id}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-white dark:bg-dark-lighter border border-orange-200 text-orange-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-50 transition"
        >
          Mettre à jour le stock <ArrowRight size={14}/>
        </Link>
      </div>
    );
  }

  return null;
};
