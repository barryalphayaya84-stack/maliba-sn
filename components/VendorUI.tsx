
import React from 'react';

export const formatCurrency = (amount: number) => {
    if (amount === undefined || amount === null || isNaN(amount)) return '0 FCFA';
    return amount.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' FCFA';
};

export const StatusBadge = ({ status }: { status: string }) => {
    const s = status?.toLowerCase() || 'pending';
    const styles: unknown = {
        active: "bg-green-100 text-green-700 border-green-200", delivered: "bg-green-100 text-green-700 border-green-200", completed: "bg-green-100 text-green-700 border-green-200",
        shipped: "bg-blue-100 text-blue-700 border-blue-200", processing: "bg-indigo-100 text-indigo-700 border-indigo-200",
        paid: "bg-purple-100 text-purple-700 border-purple-200",
        pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
        cancelled: "bg-red-100 text-red-700 border-red-200", failed: "bg-red-100 text-red-700 border-red-200",
        refunded: "bg-gray-100 text-gray-700 border-gray-200",
        vip: "bg-purple-100 text-purple-700 border-purple-200",
        out_of_stock: "bg-red-50 text-red-600 border-red-100",
        draft: "bg-gray-100 text-gray-600 border-gray-200",
        archived: "bg-gray-800 text-gray-300 border-gray-600",
        published: "bg-green-100 text-green-700 border-green-200",
        reported: "bg-red-100 text-red-700 border-red-200",
        scheduled: "bg-blue-100 text-blue-700 border-blue-200",
        sent: "bg-green-100 text-green-700 border-green-200",
        inactive: "bg-gray-100 text-gray-500 border-gray-200",
        new: "bg-blue-50 text-blue-600 border-blue-100",
        replied: "bg-blue-50 text-blue-600 border-blue-200",
        paused: "bg-orange-100 text-orange-700 border-orange-200",
        ended: "bg-gray-200 text-gray-600 border-gray-300",
        expired: "bg-gray-200 text-gray-500 border-gray-300",
        hidden: "bg-gray-200 text-gray-500 border-gray-300",
        approved: "bg-green-100 text-green-700 border-green-200",
        rejected: "bg-red-100 text-red-700 border-red-200"
    };
    const labels: unknown = {
        delivered: "Livrée", shipped: "Expédiée", paid: "Payée", pending: "En attente", 
        cancelled: "Annulée", processing: "En préparation", completed: "Terminée",
        refunded: "Remboursé", vip: "VIP", active: "Actif", draft: "Brouillon", out_of_stock: "Rupture",
        published: "Publié", reported: "Signalé", scheduled: "Planifié", sent: "Envoyé", archived: "Archivé",
        inactive: "Inactif", new: "Nouveau", replied: "Répondu", paused: "En pause", ended: "Terminée", expired: "Expiré",
        hidden: "Masqué", approved: "Approuvé", rejected: "Rejeté"
    };
    return (
        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles[s] || styles.pending}`}>
            {labels[s] || s}
        </span>
    );
};
