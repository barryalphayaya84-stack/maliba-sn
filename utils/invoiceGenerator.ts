
import { Order } from '../types';

export const generateInvoiceHTML = (order: Order, shopName: string) => {
  const showToast = (msg: string, _type = 'success') => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:9999;padding:.75rem 1rem;border-radius:.75rem;background:#22c55e;color:white;font-size:.875rem;box-shadow:0 4px 6px rgba(0,0,0,.15)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };
  const date = new Date(order.date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });
  const subtotal = order.total_amount - (order.shipping_cost || 0);
  
  return `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Facture #${order.id.slice(0, 8).toUpperCase()}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { 
            font-family: 'Inter', sans-serif; 
            padding: 40px; 
            color: #1e293b; 
            background: #fff; 
            max-width: 800px; 
            margin: 0 auto; 
            font-size: 14px;
          }
          .header { 
            display: flex; 
            justify-content: space-between; 
            align-items: flex-start; 
            padding-bottom: 30px; 
            border-bottom: 2px solid #f1f5f9; 
            margin-bottom: 40px; 
          }
          .logo {
            font-size: 28px;
            font-weight: 800;
            color: #8c52ff;
            letter-spacing: -1px;
            line-height: 1;
          }
          .logo span { color: #ff9700; }
          .invoice-meta { text-align: right; }
          .invoice-title { font-size: 32px; font-weight: 800; color: #0f172a; margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 1px; }
          .invoice-number { color: #64748b; font-weight: 500; font-size: 16px; margin: 0; }
          
          .columns { display: flex; justify-content: space-between; gap: 40px; margin-bottom: 40px; }
          .col { flex: 1; }
          .label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px; letter-spacing: 0.5px; }
          .value { font-weight: 600; line-height: 1.5; color: #334155; }
          .value strong { color: #0f172a; font-weight: 700; font-size: 15px; display: block; margin-bottom: 2px; }
          
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { text-align: left; padding: 12px 10px; background: #f8fafc; color: #475569; font-weight: 600; font-size: 12px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
          td { padding: 16px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
          .item-name { font-weight: 600; color: #0f172a; display: block; margin-bottom: 2px; }
          .item-ref { font-size: 11px; color: #94a3b8; }
          .text-right { text-align: right; }
          .font-mono { font-family: monospace; }
          
          .totals { display: flex; justify-content: flex-end; }
          .totals-box { width: 300px; }
          .total-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; }
          .total-row.final { border-bottom: none; border-top: 2px solid #0f172a; color: #0f172a; font-size: 18px; font-weight: 800; padding-top: 15px; margin-top: 5px; }
          
          .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            margin-top: 5px;
          }
          .badge-paid { background: #dcfce7; color: #166534; }
          .badge-pending { background: #ffedd5; color: #9a3412; }
          
          .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center; color: #94a3b8; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">MALI<span>BA</span></div>
            <div style="margin-top: 8px; color: #64748b; font-size: 13px;">Plateforme E-commerce Officielle</div>
          </div>
          <div class="invoice-meta">
            <h1 class="invoice-title">Facture</h1>
            <p class="invoice-number">#${order.id.slice(0, 8).toUpperCase()}</p>
            ${order.status === 'completed' || order.status === 'delivered' || order.payment_method !== 'cod' 
              ? '<span class="badge badge-paid">Payée</span>' 
              : '<span class="badge badge-pending">En attente de paiement</span>'}
          </div>
        </div>

        <div class="columns">
          <div class="col">
            <div class="label">Vendeur</div>
            <div class="value">
              <strong>${shopName}</strong>
              Via MALIBA Marketplace<br>
              Ngor, Almadies, Sénégal<br>
              support@maliba.sn
            </div>
          </div>
          <div class="col">
            <div class="label">Facturé à</div>
            <div class="value">
              <strong>${order.customer_name}</strong>
              ${order.shipping_address}<br>
              ${order.customer_email}
            </div>
          </div>
          <div class="col">
            <div class="label">Détails</div>
            <div class="value">
              Date: ${date}<br>
              Paiement: ${order.payment_method === 'cod' ? 'À la livraison' : order.payment_method.toUpperCase()}<br>
              Articles: ${order.items.length}
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th width="50%">Description</th>
              <th width="15%" class="text-right">Prix Unit.</th>
              <th width="10%" class="text-right">Qté</th>
              <th width="25%" class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map((item) => `
              <tr>
                <td>
                  <span class="item-name">${item.name}</span>
                  <span class="item-ref">REF: ${item.id ? item.id.slice(0,6).toUpperCase() : 'N/A'}</span>
                </td>
                <td class="text-right">${item.price.toLocaleString()} F</td>
                <td class="text-right">${item.qty}</td>
                <td class="text-right"><strong>${(item.qty * item.price).toLocaleString()} F</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-box">
            <div class="total-row">
              <span>Sous-total</span>
              <span>${subtotal.toLocaleString()} FCFA</span>
            </div>
            <div class="total-row">
              <span>Livraison</span>
              <span>${(order.shipping_cost || 0).toLocaleString()} FCFA</span>
            </div>
            <div class="total-row final">
              <span>Total Net</span>
              <span>${order.total_amount.toLocaleString()} FCFA</span>
            </div>
          </div>
        </div>

        <div class="footer">
          <p>Merci pour votre confiance ! Pour toute question concernant cette commande, contactez le support.</p>
          <p>MALIBA Inc. - RC: SN-DKR-2024-B-12345 - Dakar, Sénégal</p>
        </div>
        
        <script>
           window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;
};

export const openInvoice = (order: Order, shopName: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) { showToast("Veuillez autoriser les pop-ups."); return; }
    printWindow.document.write(generateInvoiceHTML(order, shopName));
    printWindow.document.close();
};
